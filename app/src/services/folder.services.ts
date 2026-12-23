import folderRepository from '../repositories/folder.repository';
import nodeRepository from '../repositories/nodes.repository';
import AppError from "../utils/AppError";

async function createFolder(name: string, parentId: string | null, userId: string) {
	let parentNodeId: string | null = null;
	if(parentId !== null){
		const parentFolder = await nodeRepository.findOwnedFolder(parentId, userId);
		if(!parentFolder)
			throw new AppError('Parent folder is not found', 404);
		parentNodeId = parentFolder.id;
	}
	const folderData = await folderRepository.createFolder(name, userId);
	try {
		await nodeRepository.insert('folder', name, parentNodeId, userId, folderData.id);
	} catch (err: Error | any) {
		await folderRepository.deleteFolder(folderData.id, userId).catch((cleanupErr: Error | any) => {
			console.error('Error during cleanup', cleanupErr, ', message:', cleanupErr?.message);
		});
		throw err;
	}
	return folderData;
}

async function getFolderById(id: string, userId: string) {
	try {
		return await folderRepository.findById(id, userId);
	} catch (err: Error | any) {
		console.error('Error', err, ', message:', err?.message);
		throw err;
	}
}

async function getAllFolders(parentId: string | null, userId: string) {
	let parentNodeId: string | null = null;
	if(parentId !== null){
		const parentFolder = await nodeRepository.findOwnedFolder(parentId, userId);
		if(!parentFolder)
			throw new AppError('Parent folder is not found', 404);
		parentNodeId = parentFolder.id;
	}
	try {
		return await folderRepository.findAll(parentNodeId, userId);
	} catch (err: Error | any) {
		console.error('Error', err, ', message:', err?.message);
		throw err;
	}
}

async function deleteFolder(id: string, userId: string) {
        const folder = await folderRepository.findById(id, userId);
        if(!folder)
                throw new AppError('Folder not found', 404);
		await folderRepository.deleteChildren(id, userId);
        const deletedFolder = await folderRepository.deleteFolder(id, userId);
        if(!deletedFolder)
                throw new AppError('Folder not found', 404);
        try {
                await nodeRepository.deleteNode(id, userId);
        } catch (err: Error | any) {
                try {
                        const newFolder = await folderRepository.createFolder(folder.name, userId);
                        await nodeRepository.changeElementId(folder.id, newFolder.id, userId);
                } catch (cleanupErr) {
                        console.error('Error during cleanup', cleanupErr);
                }
                throw err;
        }
        return deletedFolder;
}

async function renameFolder(id: string, newName: string, userId: string) {
	const trimmedName = newName?.trim();
	if(!trimmedName)
		throw new AppError('File name is empty or invalid', 400);
	const folder = await folderRepository.findById(id, userId);
	if(!folder)
		throw new AppError('Folder not found', 404);
	const oldName = folder.name;
	const folderData = await folderRepository.renameFolder(id, trimmedName, userId);
	try {
		await nodeRepository.renameNode(id, trimmedName, userId);
	} catch (err: Error | any) {
		await folderRepository.renameFolder(id, oldName, userId).catch((cleanupErr: Error | any) => {
			console.error('Error during cleanup', cleanupErr, ', message:', cleanupErr?.message);
		});
		throw err;
	}
	return folderData;
}
export default { createFolder, getFolderById, getAllFolders, deleteFolder, renameFolder };