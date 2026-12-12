import pool from '../config/db';

async function upload(file: Buffer, name: string){
    const { rows } = await pool.query(
        'INSERT INTO files (file, name, created_at) VALUES ($1, $2, CURRENT_DATE) RETURNING id, file',
        [file, name]
    );
    return rows[0];
}

async function findById(id: string, ownerId: string) {
    const { rows } = await pool.query(
        `SELECT f.id, f.file, f.name, f.created_at
         FROM files f
         JOIN nodes n ON n.file_id = f.id
         WHERE f.id = $1 AND n.owner_id = $2 AND n.type = 'file'`,
        [id, ownerId]
    );
    return rows[0];
}

async function deleteById(id: string, ownerId: string) {
    const { rows } = await pool.query(
        `WITH owned_node AS (
             DELETE FROM nodes
             WHERE file_id = $1 AND owner_id = $2 AND type = 'file'
             RETURNING file_id
         )
         DELETE FROM files f
         USING owned_node n
         WHERE f.id = n.file_id
         RETURNING f.id`,
        [id, ownerId]
    )
    return rows[0];
}

async function findAll(parentId: string | null, ownerId: string) {
    const { rows } = await pool.query(
        `SELECT f.id, f.name, f.created_at
         FROM files f
         JOIN nodes n ON n.file_id = f.id
         WHERE n.owner_id = $2
           AND n.type = 'file'
           AND n.parent_id IS NOT DISTINCT FROM $1
         ORDER BY f.created_at DESC`,
        [parentId, ownerId]
    );
    return rows;
}

async function renameFile(id: string, newName: string, ownerId: string) {
    const { rows } = await pool.query(
        `UPDATE files f
         SET name = $2
         FROM nodes n
         WHERE f.id = n.file_id AND n.id = $1 AND n.owner_id = $3 AND n.type = 'file'
         RETURNING f.id, f.name`,
        [id, newName, ownerId]
    );
    return rows[0];
}


export default { upload, findById, deleteById, findAll, renameFile };
