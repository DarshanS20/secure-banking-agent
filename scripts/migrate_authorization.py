import argparse
import os
from pathlib import Path

import psycopg

PROJECT_ROOT = Path(__file__).resolve().parents[1]
MIGRATIONS_DIRECTORY = PROJECT_ROOT / "sql"


def parse_args() -> argparse.Namespace:
    parser = argparse.ArgumentParser(
        description="Apply the Agentic RAG PostgreSQL schemas and seed policy."
    )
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
    with psycopg.connect(args.database_url) as connection:
        migration_paths = sorted(MIGRATIONS_DIRECTORY.glob("*.sql"))
        if not migration_paths:
            raise RuntimeError("No SQL migrations were found")
        for migration_path in migration_paths:
            connection.execute(migration_path.read_text(encoding="utf-8"))
            print(f"Applied {migration_path.name}")
    print("Database schemas migrated and authorization seed policy applied.")


if __name__ == "__main__":
    main()
