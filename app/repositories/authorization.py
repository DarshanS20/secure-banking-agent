from dataclasses import dataclass
from typing import Protocol

from psycopg.rows import dict_row
from psycopg_pool import ConnectionPool

from app.latency import latency_span
from app.schemas.authorization import AuthorizationPolicySnapshot
from app.schemas.knowledge import KnowledgeAudience
from app.schemas.security import (
    AuthContext,
    PermissionCode,
    tool_scopes_for_permissions,
)


class AuthorizationRepository(Protocol):
    """Read-only policy operations required by authentication and tools."""

    def resolve_principal(self, external_subject: str) -> AuthContext | None: ...

    def resolve_login(self, username: str) -> "LoginCredential | None": ...

    def load_policy_snapshot(self) -> AuthorizationPolicySnapshot: ...


@dataclass(frozen=True)
class LoginCredential:
    external_subject: str
    password_hash: str


class SqlAuthorizationRepository:
    """Resolve normalized RBAC policy from PostgreSQL."""

    def __init__(self, pool: ConnectionPool) -> None:
        self._pool = pool

    def resolve_principal(self, external_subject: str) -> AuthContext | None:
        with (
            latency_span("auth.rbac.principal"),
            self._pool.connection() as connection,
            connection.cursor(row_factory=dict_row) as cursor,
        ):
            cursor.execute(
                """
                    SELECT
                        u.external_subject,
                        u.banking_user_id,
                        array_agg(DISTINCT r.code ORDER BY r.code) AS roles,
                        array_agg(DISTINCT p.code ORDER BY p.code) AS permissions
                    FROM rbac.users AS u
                    JOIN rbac.user_roles AS ur ON ur.user_id = u.id
                    JOIN rbac.roles AS r ON r.id = ur.role_id
                    JOIN rbac.role_permissions AS rp ON rp.role_id = r.id
                    JOIN rbac.permissions AS p ON p.id = rp.permission_id
                    WHERE u.external_subject = %s
                      AND u.status = 'active'
                    GROUP BY
                        u.external_subject,
                        u.banking_user_id
                    """,
                (external_subject,),
            )
            row = cursor.fetchone()

        if row is None:
            return None
        permissions = frozenset(row["permissions"])
        return AuthContext(
            principal_id=row["external_subject"],
            banking_user_id=row["banking_user_id"],
            roles=frozenset(row["roles"]),
            permissions=permissions,
            tool_scopes=tool_scopes_for_permissions(
                permissions,
                self._load_tool_permissions(),
            ),
        )

    def resolve_login(self, username: str) -> LoginCredential | None:
        with self._pool.connection() as connection:
            row = connection.execute(
                """
                SELECT u.external_subject, c.password_hash
                FROM rbac.local_credentials AS c
                JOIN rbac.users AS u ON u.id = c.user_id
                WHERE c.username = %s
                  AND u.status = 'active'
                """,
                (username,),
            ).fetchone()
        if row is None:
            return None
        return LoginCredential(external_subject=row[0], password_hash=row[1])

    def _load_tool_permissions(self) -> dict[str, frozenset[PermissionCode]]:
        with (
            latency_span("auth.rbac.tool_permissions"),
            self._pool.connection() as connection,
        ):
            rows = connection.execute(
                """
                    SELECT t.name, p.code
                    FROM rbac.tools AS t
                    JOIN rbac.tool_permissions AS tp ON tp.tool_id = t.id
                    JOIN rbac.permissions AS p ON p.id = tp.permission_id
                    WHERE t.enabled
                    ORDER BY t.name, p.code
                    """,
            ).fetchall()
        permissions: dict[str, set[PermissionCode]] = {}
        for tool_name, permission in rows:
            permissions.setdefault(tool_name, set()).add(permission)
        return {
            tool_name: frozenset(tool_permissions)
            for tool_name, tool_permissions in permissions.items()
        }

    def load_policy_snapshot(self) -> AuthorizationPolicySnapshot:
        with self._pool.connection() as connection:
            role_codes = {
                row[0]
                for row in connection.execute(
                    "SELECT code FROM rbac.roles ORDER BY code"
                ).fetchall()
            }
            role_permissions: dict[str, set[str]] = {role: set() for role in role_codes}
            tool_permissions: dict[str, set[str]] = {}
            role_audiences: dict[str, set[KnowledgeAudience]] = {
                role: set() for role in role_codes
            }
            knowledge_inheritance: dict[str, set[str]] = {
                role: set() for role in role_codes
            }

            for role_code, permission_code in connection.execute(
                """
                SELECT r.code, p.code
                FROM rbac.role_permissions AS rp
                JOIN rbac.roles AS r ON r.id = rp.role_id
                JOIN rbac.permissions AS p ON p.id = rp.permission_id
                ORDER BY r.code, p.code
                """
            ).fetchall():
                role_permissions[role_code].add(permission_code)

            for tool_name, permission_code in connection.execute(
                """
                SELECT t.name, p.code
                FROM rbac.tool_permissions AS tp
                JOIN rbac.tools AS t ON t.id = tp.tool_id
                JOIN rbac.permissions AS p ON p.id = tp.permission_id
                WHERE t.enabled
                ORDER BY t.name, p.code
                """
            ).fetchall():
                tool_permissions.setdefault(tool_name, set()).add(permission_code)

            for role_code, audience in connection.execute(
                """
                SELECT r.code, rka.audience
                FROM rbac.role_knowledge_audiences AS rka
                JOIN rbac.roles AS r ON r.id = rka.role_id
                ORDER BY r.code, rka.audience
                """
            ).fetchall():
                role_audiences[role_code].add(KnowledgeAudience(audience))

            for reader_code, source_code in connection.execute(
                """
                SELECT reader.code, source.code
                FROM rbac.knowledge_role_inheritance AS kri
                JOIN rbac.roles AS reader ON reader.id = kri.reader_role_id
                JOIN rbac.roles AS source ON source.id = kri.source_role_id
                ORDER BY reader.code, source.code
                """
            ).fetchall():
                knowledge_inheritance[reader_code].add(source_code)

        return AuthorizationPolicySnapshot(
            role_permissions={
                role: frozenset(permissions)
                for role, permissions in role_permissions.items()
            },
            tool_permissions={
                tool: frozenset(permissions)
                for tool, permissions in tool_permissions.items()
            },
            role_audiences={
                role: frozenset(audiences) for role, audiences in role_audiences.items()
            },
            knowledge_role_inheritance={
                role: frozenset(inherited_roles)
                for role, inherited_roles in knowledge_inheritance.items()
            },
        )
