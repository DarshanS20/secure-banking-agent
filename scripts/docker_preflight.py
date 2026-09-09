"""Read-only dependency checks for the container workflow (no model inference)."""

import argparse
import json
import sys
from urllib.error import URLError
from urllib.request import urlopen

import psycopg
from psycopg import sql
from psycopg_pool import ConnectionPool
from pydantic import ValidationError

from app.config import AppSettings
from app.repositories.authorization import SqlAuthorizationRepository


class PreflightError(RuntimeError):
    """An actionable configuration or dependency failure."""


def check_ollama(settings: AppSettings) -> None:
    required = set()
    if settings.generation_provider == "ollama":
        required.add(settings.generation_model)
    if settings.guardrail_provider == "ollama":
        required.add(settings.guardrail_model)
    if settings.embedding_provider == "ollama":
        required.add(settings.embedding_model)
    if not required:
        return
    try:
        with urlopen(
            f"{settings.ollama_base_url.rstrip('/')}/api/tags", timeout=10
        ) as response:
            payload = json.load(response)
        available = {model["name"] for model in payload["models"]}
    except (URLError, OSError, ValueError, KeyError, TypeError) as exc:
        raise PreflightError(
            "Cannot query Ollama. Start ./scripts/run_ollama_docker.sh on the Mac; "
            "check DOCKER_OLLAMA_PORT and container-to-host connectivity."
        ) from exc
    missing = sorted(
        model
        for model in required
        if model not in available and f"{model}:latest" not in available
    )
    if missing:
        raise PreflightError(
            f"Ollama models missing: {', '.join(missing)}. "
            "Restart the host launcher to pull the configured models."
        )
    print("OK: configured Ollama models are available.")


def check_model_backends(settings: AppSettings) -> None:
    """Validate only model backends that the selected providers require."""
    check_ollama(settings)
    if "gemini" in {
        settings.generation_provider,
        settings.guardrail_provider,
        settings.embedding_provider,
    }:
        # AppSettings already verifies presence without disclosing the secret. A
        # live request is deliberately left to opt-in integration tests.
        print("OK: Gemini API key configured (live API not called by preflight).")


def check_database(settings: AppSettings) -> None:
    try:
        with psycopg.connect(settings.database_url, connect_timeout=5) as connection:
            connection.execute("SET statement_timeout = '10s'")
            connection.execute(
                "SELECT user_id, username, password_hash FROM rbac.local_credentials LIMIT 0"
            )
            count = connection.execute(
                sql.SQL("SELECT count(*) FROM {} WHERE embedding IS NOT NULL").format(
                    sql.Identifier(settings.knowledge_table)
                )
            ).fetchone()[0]
            vector_type = connection.execute(
                """SELECT format_type(atttypid, atttypmod) FROM pg_attribute
                   WHERE attrelid = to_regclass(%s) AND attname = 'embedding'
                   AND NOT attisdropped""",
                (sql.Identifier(settings.knowledge_table).as_string(),),
            ).fetchone()
            connection.execute(
                sql.SQL(
                    "SELECT chunk_id, source_document_id, page_content, metadata, "
                    "allowed_roles, embedding, updated_at FROM {} LIMIT 0"
                ).format(sql.Identifier(settings.knowledge_table))
            )
        with ConnectionPool(
            settings.database_url,
            min_size=1,
            max_size=1,
            kwargs={"connect_timeout": 5, "options": "-c statement_timeout=10000"},
            timeout=10,
        ) as pool:
            SqlAuthorizationRepository(pool).load_policy_snapshot()
    except Exception as exc:
        # Do not print database exceptions: connection errors can include credentials.
        raise PreflightError(
            "Database/schema check failed. Check PostgreSQL health and DATABASE_URL; "
            "run scripts/migrate_authorization.py and scripts/ingest_pgvector.py "
            "explicitly through the admin service."
        ) from exc
    if not count:
        raise PreflightError(
            "Knowledge index is empty. Run ingestion through the admin service."
        )
    if vector_type != (f"vector({settings.embedding_dimensions})",):
        raise PreflightError(
            "Knowledge vector dimensions differ from EMBEDDING_DIMENSIONS. "
            "Check configuration before explicitly rebuilding the index."
        )
    print(f"OK: authorization schema and knowledge index ({count} chunks).")


def main() -> int:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument(
        "--models-only",
        action="store_true",
        help="Check configured model backends before database setup.",
    )
    parser.add_argument("--ollama-only", action="store_true", help=argparse.SUPPRESS)
    args = parser.parse_args()
    try:
        try:
            settings = AppSettings()
        except ValidationError as exc:
            fields = ", ".join(
                ".".join(map(str, error["loc"])) for error in exc.errors()
            )
            raise PreflightError(
                f"Invalid runtime settings: {fields}. Check .env."
            ) from exc
        check_model_backends(settings)
        if not (args.models_only or args.ollama_only):
            check_database(settings)
    except PreflightError as exc:
        print(f"Preflight failed: {exc}", file=sys.stderr)
        return 1
    return 0


if __name__ == "__main__":
    sys.exit(main())
