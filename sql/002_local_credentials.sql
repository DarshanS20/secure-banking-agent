CREATE TABLE IF NOT EXISTS rbac.local_credentials (
    user_id BIGINT PRIMARY KEY REFERENCES rbac.users(id) ON DELETE CASCADE,
    username TEXT NOT NULL UNIQUE,
    password_hash TEXT NOT NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CHECK (username = LOWER(BTRIM(username))),
    CHECK (LENGTH(username) BETWEEN 1 AND 128)
);

CREATE INDEX IF NOT EXISTS local_credentials_username_idx
ON rbac.local_credentials (username);
