import pool from '../config/db';

async function createFolder(name: string, parentId: string | null, userId: string) {
    const { rows } = await pool.query(
        'INSERT INTO nodes (name, parent_id, user_id, type) VALUES ($1, $2, $3, $4) RETURNING id',
        [name, parentId, userId, 'folder']
    );
    return rows[0];
}

async function findById(id: string, userId: string) {
    const { rows } = await pool.query(
        `SELECT id, name, parent_id, user_id, type
         FROM nodes
         WHERE id = $1 AND user_id = $2 AND type = 'folder'`,
        [id, userId]
    );
    return rows[0];
}

async function findOwnedFolder(id: string, userId: string) {
    const { rows } = await pool.query(
        `SELECT id
         FROM nodes
         WHERE id = $1 AND user_id = $2 AND type = 'folder'`,
        [id, userId]
    );
    return rows[0];
}

async function findAll(parentId: string | null, userId: string) {
    const { rows } = await pool.query(
        `SELECT id, name, parent_id, user_id, type
         FROM nodes
         WHERE parent_id IS NOT DISTINCT FROM $1 AND user_id = $2 AND type = 'folder'`,
        [parentId, userId]
    );
    return rows;
}
async function deleteFolder(id: string, userId: string) {
    const { rows } = await pool.query(
        `DELETE FROM folders
         WHERE id = $1 AND user_id = $2
         RETURNING id`,
        [id, userId]
    );
    return rows[0];
}

async function renameFolder(id: string, newName: string, userId: string) {
    const { rows } = await pool.query(
        `UPDATE nodes
         SET name = $2
         WHERE id = $1 AND user_id = $3 AND type = 'folder'
         RETURNING id, name`,
        [id, newName, userId]
    );
    return rows[0];
}

export default { createFolder, findById, findOwnedFolder, findAll, deleteFolder, renameFolder };