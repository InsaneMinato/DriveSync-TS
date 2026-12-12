CREATE EXTENSION IF NOT EXISTS citext;

CREATE TABLE IF NOT EXISTS users (
    id            UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    username      CITEXT UNIQUE NOT NULL,
    email         CITEXT UNIQUE NOT NULL,
    password_hash TEXT NOT NULL,
    quota_bytes   BIGINT NOT NULL DEFAULT 1073741824 CHECK (quota_bytes >= 0),
    used_bytes    BIGINT NOT NULL DEFAULT 0 CHECK (used_bytes >= 0),
    created_at    TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS files (
    id         UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    file       BYTEA NOT NULL,
    name       TEXT NOT NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now()

);

CREATE TABLE IF NOT EXISTS nodes (
    id        UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    file_id   UUID UNIQUE,
    type      TEXT NOT NULL,
    name      TEXT NOT NULL,
    parent_id UUID,
    owner_id  UUID NOT NULL,
    CONSTRAINT nodes_file_id_fkey
    FOREIGN KEY (file_id) REFERENCES files(id),
    CONSTRAINT nodes_parent_id_fkey
    FOREIGN KEY (parent_id) REFERENCES nodes(id),
    CONSTRAINT nodes_owner_id_fkey
    FOREIGN KEY (owner_id) REFERENCES users(id)
);

CREATE TABLE IF NOT EXISTS folders (
                                       id         UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id    UUID REFERENCES users(id),
    name       TEXT NOT NULL,
    parent_id  UUID REFERENCES nodes(id) ON DELETE CASCADE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
