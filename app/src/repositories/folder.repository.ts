import pool from '../config/db';

async function createFolder(name: string, userId: string) {
    const { rows } = await pool.query(
        'INSERT INTO folders (name, user_id) VALUES ($1, $2) RETURNING id, name, user_id',
        [name, userId]
    );
    return rows[0];
}

async function findById(id: string, userId: string) {
    const { rows } = await pool.query(
        `SELECT id, name, user_id
         FROM folders
         WHERE id = $1 AND user_id = $2`,
        [id, userId]
    );
    return rows[0];
}

async function findOwnedFolder(id: string, userId: string) {
    const { rows } = await pool.query(
        `SELECT id
         FROM folders
         WHERE id = $1 AND user_id = $2`,
        [id, userId]
    );
    return rows[0];
}

async function findAll(userId: string) {
    const { rows } = await pool.query(
        `SELECT id, name, user_id
         FROM folders
         WHERE user_id = $1`,
        [userId]
    );
    return rows[0];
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
        `UPDATE folders
         SET name = $2
         WHERE id = $1 AND user_id = $3
         RETURNING id, name`,
        [id, newName, userId]
    );
    return rows[0];
}

export default { createFolder, findById, findOwnedFolder, findAll, deleteFolder, renameFolder };