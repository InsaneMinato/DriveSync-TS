import pool from '../config/db';

async function insert(type: string, name: string, parentId: string | null, userId: string, fileId: string | null){
    const { rows } = await pool.query(
        'INSERT INTO nodes (type, name, parent_id, user_id, element_id) VALUES ($1, $2, $3, $4, $5) RETURNING *',
        [type, name, parentId, userId, fileId]
    );
    return rows[0];
}

async function findById(id: string) {
    const { rows } = await pool.query(
        'SELECT id, element_id, type, name, parent_id, user_id FROM nodes WHERE id = $1',
        [id]
    );
    return rows[0];
}

async function findOwnedFolder(parentId: string, userId: string) {
    const { rows } = await pool.query(
        "SELECT id FROM nodes WHERE id IS NOT DISTINCT FROM $1 AND user_id = $2 AND type = 'folder' ",
        [parentId, userId]
    );
    return rows[0];
}

async function deleteNode(elementId: string, userId: string) {
    const { rows } = await pool.query(
        'DELETE FROM nodes WHERE element_id = $1 AND user_id = $2 RETURNING id',
        [elementId, userId]
    );
    return rows[0];
}
async function renameNode(elementId: string, newName: string, userId: string) {
    const { rows } = await pool.query(
        'UPDATE nodes SET name = $1 WHERE element_id = $2 AND user_id = $3 RETURNING id',
        [newName, elementId, userId]
    );
    return rows[0];
}

async function findAllFolders(parentId: string | null, userId: string) {
    const { rows } = await pool.query(
        `SELECT id, type, name, parent_id, user_id , element_id
         FROM nodes 
         WHERE parent_id IS NOT DISTINCT FROM $1 AND user_id = $2 AND type = 'folder'`,
        [parentId, userId]
    );
    return rows;
}

async function findAllFiles(parentId: string | null, userId: string) {
    const { rows } = await pool.query(
        `SELECT id, type, name, parent_id, user_id, element_id 
         FROM nodes 
         WHERE parent_id IS NOT DISTINCT FROM $1 AND user_id = $2 AND type = 'file'`,
        [parentId, userId]
    );
    return rows;
}

async function changeElementId(oldElementId: string, newElementId: string, userId: string) {
    const { rows } = await pool.query(
        'UPDATE nodes SET element_id = $1 WHERE element_id = $2 AND user_id = $3 RETURNING id',
        [newElementId, oldElementId, userId]
    );
    return rows[0];
}

export default { insert, findById, findOwnedFolder, deleteNode, renameNode, findAllFolders, findAllFiles, changeElementId };
