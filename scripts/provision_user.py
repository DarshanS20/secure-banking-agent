import argparse
import getpass
import os

import psycopg
from argon2 import PasswordHasher


def parse_args() -> argparse.Namespace:
    parser = argparse.ArgumentParser(
        description="Provision one login identity and assign its SQL roles."
    )
    parser.add_argument("--principal-id", required=True)
    parser.add_argument("--username", required=True)
    parser.add_argument(
        "--roles",
        nargs="+",
        required=True,
    )
    parser.add_argument("--banking-user-id")
    parser.add_argument(
        "--database-url",
        default=os.environ.get(
            "DATABASE_URL",
            "postgresql://postgres:postgres@localhost:55432/agentic_rag",
        ),
    )
    return parser.parse_args()


def main() -> None:
    args = parse_args()
    username = args.username.strip().casefold()
    if not username or len(username) > 128:
        raise SystemExit("Username must contain between 1 and 128 characters")
    password = os.environ.get("LOCAL_LOGIN_PASSWORD")
    if password is None:
        password = getpass.getpass("Local demo password: ")
    if not password:
        raise SystemExit("Local demo password must not be empty")
    password_hash = PasswordHasher().hash(password)
    roles = frozenset(role.strip() for role in args.roles if role.strip())
    if not roles:
        raise SystemExit("At least one non-empty role is required")
    if "customer" in roles and not args.banking_user_id:
        raise SystemExit("Customer principals require --banking-user-id")

    with psycopg.connect(args.database_url) as connection:
        existing_roles = {
            row[0]
            for row in connection.execute(
                "SELECT code FROM rbac.roles WHERE code = ANY(%s)",
                (list(roles),),
            ).fetchall()
        }
        unknown_roles = roles.difference(existing_roles)
        if unknown_roles:
            rendered_roles = ", ".join(sorted(unknown_roles))
            raise SystemExit(f"Unknown SQL roles: {rendered_roles}")

        user_id = connection.execute(
            """
            INSERT INTO rbac.users (
                external_subject,
                banking_user_id,
                status
            )
            VALUES (%s, %s, 'active')
            ON CONFLICT (external_subject) DO UPDATE SET
                banking_user_id = EXCLUDED.banking_user_id,
                status = 'active',
                updated_at = CURRENT_TIMESTAMP
            RETURNING id
            """,
            (args.principal_id, args.banking_user_id),
        ).fetchone()
        if user_id is None:
            raise RuntimeError("Provisioning did not return a user ID")

        connection.execute(
            "DELETE FROM rbac.user_roles WHERE user_id = %s",
            (user_id[0],),
        )
        assignment = connection.execute(
            """
            INSERT INTO rbac.user_roles (user_id, role_id)
            SELECT %s, id FROM rbac.roles WHERE code = ANY(%s)
            """,
            (user_id[0], sorted(roles)),
        )
        if assignment.rowcount != len(roles):
            raise RuntimeError("One or more requested roles do not exist")

        connection.execute(
            """
            INSERT INTO rbac.local_credentials (user_id, username, password_hash)
            VALUES (%s, %s, %s)
            ON CONFLICT (user_id) DO UPDATE SET
                username = EXCLUDED.username,
                password_hash = EXCLUDED.password_hash,
                updated_at = CURRENT_TIMESTAMP
            """,
            (user_id[0], username, password_hash),
        )

    role_names = ", ".join(sorted(roles))
    print(
        f"Provisioned {args.principal_id} as {username} with roles: {role_names}"
    )


if __name__ == "__main__":
    main()
