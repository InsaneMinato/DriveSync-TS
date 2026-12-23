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

async function findAll(parentId: string | null, user_id: string) {
     const { rows } = await pool.query(
        `SELECT f.id, f.name, f.created_at
         FROM folders f
         JOIN nodes n ON n.element_id = f.id
         WHERE n.user_id = $2
           AND n.type = 'folder'
           AND n.parent_id IS NOT DISTINCT FROM $1`,
        [parentId, user_id]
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
        `UPDATE folders
         SET name = $2
         WHERE id = $1 AND user_id = $3
         RETURNING id, name`,
        [id, newName, userId]
    );
    return rows[0];
}

async function deleteChildren(id: string, userId: string) {
    const { rows } = await pool.query(
        `WITH RECURSIVE subtree AS (
             SELECT n.id, n.element_id, n.type
             FROM nodes n
             WHERE n.element_id = $1 AND n.user_id = $2 AND n.type = 'folder'
             UNION ALL
             SELECT c.id, c.element_id, c.type
             FROM nodes c
             JOIN subtree s ON c.parent_id = s.id
         ),
         deleted_files AS (
             DELETE FROM files f
             USING subtree s
             WHERE f.id = s.element_id AND s.type = 'file'
             RETURNING f.id
         )
         DELETE FROM folders f
         USING subtree s
         WHERE f.id = s.element_id AND s.type = 'folder' AND f.id <> $1
         RETURNING f.id`,
        [id, userId]
    );
    return rows;
}

export default { createFolder, findById, findOwnedFolder, findAll, deleteFolder, renameFolder, deleteChildren };