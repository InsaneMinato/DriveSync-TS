import pool from '../config/db';

async function upload(file: Buffer, name: string, size: number) {
    const { rows } = await pool.query(
        'INSERT INTO files (data, name, size) VALUES ($1, $2, $3) RETURNING id, data, name, size, created_at',
        [file, name, size]
    );
    return rows[0];
}

async function findById(id: string, user_id: string) {
    const { rows } = await pool.query(
        `SELECT f.id, f.data, f.name, f.created_at, f.size
         FROM files f
         JOIN nodes n ON n.element_id = f.id
         WHERE f.id = $1 AND n.user_id = $2 AND n.type = 'file'`,
        [id, user_id ]
    );
    return rows[0];
}

async function deleteById(id: string, user_id: string) {
    const { rows } = await pool.query(
        `WITH owned_node AS (
             DELETE FROM nodes
             WHERE element_id = $1 AND user_id = $2 AND type = 'file'
             RETURNING element_id
         )
         DELETE FROM files f
         USING owned_node n
         WHERE f.id = n.element_id
         RETURNING f.id`,
        [id, user_id ]
    );
    return rows[0];
}

async function findAll(parentId: string | null, user_id: string) {
    const { rows } = await pool.query(
        `SELECT f.id, f.name, f.created_at, f.size
         FROM files f
         JOIN nodes n ON n.element_id = f.id
         WHERE n.user_id = $2
           AND n.type = 'file'
           AND n.parent_id IS NOT DISTINCT FROM $1
         ORDER BY f.created_at DESC`,
        [parentId, user_id]
    );
    return rows;
}

async function renameFile(id: string, newName: string, user_id: string) {
    const { rows } = await pool.query(
        `UPDATE files f
         SET name = $2
         FROM nodes n
         WHERE f.id = n.element_id AND n.element_id = $1 AND n.user_id = $3 AND n.type = 'file'
         RETURNING f.id, f.name`,
        [id, newName, user_id]
    );
    return rows[0];
}


export default { upload, findById, deleteById, findAll, renameFile };
