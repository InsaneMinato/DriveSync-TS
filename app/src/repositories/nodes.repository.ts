import pool from '../config/db';

async function insert(type: string, name: string, parentId: string | null, userId: string, fileId: string | null = null){
    const { rows } = await pool.query(
        'INSERT INTO nodes (type, name, parent_id, user_id, file_id) VALUES ($1, $2, $3, $4, $5) RETURNING id',
        [type, name, parentId, userId, fileId]
    );
    return rows[0];
}

async function findById(id: string) {
    const { rows } = await pool.query(
        'SELECT id, file_id, type, name, parent_id, user_id FROM nodes WHERE id = $1',
        [id]
    );
    return rows[0];
}

async function findOwnedFolder(id: string, userId: string) {
    const { rows } = await pool.query(
        "SELECT id FROM nodes WHERE id = $1 AND user_id = $2 AND type = 'folder'",
        [id, userId]
    );
    return rows[0];
}

async function deleteNode(id: string, userId: string) {
    const { rows } = await pool.query(
        'DELETE FROM nodes WHERE id = $1 AND user_id = $2 RETURNING id',
        [id, userId]
    );
    return rows[0];
}
async function renameNode(id: string, newName: string, userId: string) {
    const { rows } = await pool.query(
        'UPDATE nodes SET name = $1 WHERE id = $2 AND user_id = $3 RETURNING id',
        [newName, id, userId]
    );
    return rows[0];
}

export default {insert, findById, findOwnedFolder, deleteNode, renameNode};