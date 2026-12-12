import pool from '../config/db';

async function createFolder(name: string, parentId: string | null, ownerId: string) {
    const { rows } = await pool.query(
        'INSERT INTO nodes (name, parent_id, owner_id, type) VALUES ($1, $2, $3, $4) RETURNING id',
        [name, parentId, ownerId, 'folder']
    );
    return rows[0];
}

async function findById(id: string, ownerId: string) {
    const { rows } = await pool.query(
        `SELECT id, name, parent_id, owner_id, type
         FROM nodes
         WHERE id = $1 AND owner_id = $2 AND type = 'folder'`,
        [id, ownerId]
    );
    return rows[0];
}

async function findOwnedFolder(id: string, ownerId: string) {
    const { rows } = await pool.query(
        `SELECT id
         FROM nodes
         WHERE id = $1 AND owner_id = $2 AND type = 'folder'`,
        [id, ownerId]
    );
    return rows[0];
}

async function findAll(parentId: string | null, ownerId: string) {
    const { rows } = await pool.query(
        `SELECT id, name, parent_id, owner_id, type
         FROM nodes
        WHERE parent_id IS NOT DISTINCT FROM $1 AND owner_id = $2 AND type = 'folder'`,
        [parentId, ownerId]
    );
    return rows;
}
async function deleteFolder(id: string, ownerId: string) {
    const { rows } = await pool.query(
        `DELETE FROM folders
         WHERE id = $1 AND owner_id = $2
         RETURNING id`,
        [id, ownerId]
    );
    return rows[0];
}

async function renameFolder(id: string, newName: string, ownerId: string) {
    const { rows } = await pool.query(
        `UPDATE nodes
         SET name = $2
         WHERE id = $1 AND owner_id = $3 AND type = 'folder'
         RETURNING id, name`,
        [id, newName, ownerId]
    );
    return rows[0];
}

export default { createFolder, findById, findOwnedFolder, findAll, deleteFolder, renameFolder };