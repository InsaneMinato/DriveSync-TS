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
