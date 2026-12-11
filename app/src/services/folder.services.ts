const folderRepository = require('../repositories/folder.repository');
const nodeRepository = require('../repositories/nodes.repository');

async function createFolder(name: string, parentId: string | null, ownerId: string) {
    try {
        if (parentId && !await nodeRepository.findOwnedFolder(parentId, ownerId)) {
            return null;
        }
        return await folderRepository.createFolder(name, parentId, ownerId);
    } catch (err: Error | any) {
        console.error('Error', err, ', message:', err?.message);
        throw err;
    }
}

async function getFolderById(id: string, ownerId: string) {
    try {
        return await folderRepository.findById(id, ownerId);
    } catch (err: Error | any) {
        console.error('Error', err, ', message:', err?.message);
        throw err;
    }
}

async function getAllFolders(parentId: string | null, ownerId: string) {
    try {
        if (parentId && !await nodeRepository.findOwnedFolder(parentId, ownerId)) {
            return null;
        }
        return await folderRepository.findAll(parentId, ownerId);
    } catch (err: Error | any) {
        console.error('Error', err, ', message:', err?.message);
        throw err;
    }
}

export default { createFolder, getFolderById, getAllFolders };