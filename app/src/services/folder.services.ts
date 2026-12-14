import folderRepository from '../repositories/folder.repository';
import nodeRepository from '../repositories/nodes.repository';
import AppError from "../utils/AppError";

async function createFolder(name: string, parentId: string | null, userId: string) {
	if(parentId !== null){
		const parentFolder = await nodeRepository.findOwnedFolder(parentId, userId);
		if(!parentFolder)
			throw new AppError('Parent folder is not found', 404);

	}
	const folderData = await folderRepository.createFolder(name, parentId, userId);
	try {
		await nodeRepository.insert('folder', name, parentId, userId, folderData.id);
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
	if(parentId !== null){
		const parentFolder = await nodeRepository.findOwnedFolder(parentId, userId);
		if(!parentFolder)
			throw new AppError('Parent folder is not found', 404);
	}
	try {
		if (parentId && !await nodeRepository.findOwnedFolder(parentId, userId)) {
			return null;
		}
		return await folderRepository.findAll(parentId, userId);
	} catch (err: Error | any) {
		console.error('Error', err, ', message:', err?.message);
		throw err;
	}
}

async function deleteFolder(id: string, userId: string) {
	const folder = await folderRepository.findById(id, userId);
	if(!folder)
		throw new AppError('Folder not found', 404);
	try {
		return await folderRepository.deleteFolder(id, userId);
	} catch (err: Error | any) {
		console.error('Error', err, ', message:', err?.message);
		throw err;
	}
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