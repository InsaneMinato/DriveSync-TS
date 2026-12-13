import folderRepository from '../repositories/folder.repository';
import nodeRepository from '../repositories/nodes.repository';
import AppError from "../utils/AppError";

async function createFolder(name: string, parentId: string | null, ownerId: string) {
	if(parentId !== null){
		const parentFolder = await nodeRepository.findOwnedFolder(parentId, ownerId);
		if(!parentFolder)
			throw new AppError('Parent folder is not found', 404);

	}
	const folderData = await folderRepository.createFolder(name, parentId, ownerId);

	try {
		await nodeRepository.insert('folder', name, parentId, ownerId, folderData.id);
	} catch (err: Error | any) {
		await folderRepository.deleteFolder(folderData.id, ownerId).catch((cleanupErr: Error | any) => {
			console.error('Error during cleanup', cleanupErr, ', message:', cleanupErr?.message);
		});
		throw err;
	}
	return folderData;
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
	if(parentId !== null){
		const parentFolder = await nodeRepository.findOwnedFolder(parentId, ownerId);
		if(!parentFolder)
			throw new AppError('Parent folder is not found', 404);
	}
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

async function deleteFolder(id: string, ownerId: string) {
	const folder = await folderRepository.findById(id, ownerId);
	if(!folder)
		throw new AppError('Folder not found', 404);
	try {
		return await folderRepository.deleteFolder(id, ownerId);
	} catch (err: Error | any) {
		console.error('Error', err, ', message:', err?.message);
		throw err;
	}
}

async function renameFolder(id: string, newName: string, ownerId: string) {
	const trimmedName = newName?.trim();
	if(!trimmedName)
		throw new AppError('File name is empty or invalid', 400);
	const folder = await folderRepository.findById(id, ownerId);
	if(!folder)
		throw new AppError('Folder not found', 404);
	const oldName = folder.name;
	const folderData = await folderRepository.renameFolder(id, trimmedName, ownerId);
	try {
		await nodeRepository.renameNode(id, trimmedName, ownerId);
	} catch (err: Error | any) {
		await folderRepository.renameFolder(id, oldName, ownerId).catch((cleanupErr: Error | any) => {
			console.error('Error during cleanup', cleanupErr, ', message:', cleanupErr?.message);
		});
		throw err;
	}
	return folderData;
}
export default { createFolder, getFolderById, getAllFolders, deleteFolder, renameFolder };