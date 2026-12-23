import fileRepo from '../repositories/file.repository';
import nodeRepo from '../repositories/nodes.repository';
import AppError from "../utils/AppError";

async function upload(buffer: Buffer, size: number, name: string, userId: string, parentId: string | null){
	let parentNodeId: string | null = null;
	const trimmedName = name?.trim();
	if(!trimmedName)
		throw new AppError('File name is empty or invalid', 400);
	
	if(parentId !== null){
		const parentFolder = await nodeRepo.findOwnedFolder(parentId, userId);
		if(!parentFolder)
			throw new AppError('Parent folder is not found', 404);
		parentNodeId = parentFolder.id;
	}

	const fileData = await fileRepo.upload(buffer, trimmedName, size);

	try {
		await nodeRepo.insert('file', trimmedName, parentNodeId, userId, fileData.id);
	} catch (err: Error | any) {
		await fileRepo.deleteById(fileData.id, userId).catch((cleanupErr: Error | any) => {
			console.error('Error during cleanup', cleanupErr, ', message:', cleanupErr?.message);
		});
		throw err;
	}
	return fileData;
}

async function getFileById(id: string, userId: string){
	try {
		return await fileRepo.findById(id, userId);
	} catch (err: Error | any) {
		console.error('Error', err, ', message:', err?.message);
		throw err;
	}
}

async function deleteById(id: string, userId: string) {
	const file = await fileRepo.findById(id, userId);
	if(!file)
		throw new AppError('File not found', 404);
	const deletedFile = await fileRepo.deleteById(id, userId);
	if(!deletedFile)
		throw new AppError('File not found', 404);
	try {
		await nodeRepo.deleteNode(id, userId);
	} catch (err: Error | any) {
		const newFolder = await fileRepo.upload(file.name, userId, file.size).catch((cleanupErr: Error | any) => {
			console.error('Error during cleanup', cleanupErr, ', message:', cleanupErr?.message);
		});
		nodeRepo.changeElementId(file.id, newFolder.id, userId).catch((cleanupErr: Error | any) => {
			console.error('Error during cleanup', cleanupErr, ', message:', cleanupErr?.message);
		});
		throw err;
	}
	return deletedFile;
}

async function getAllFiles(parentId: string | null, userId: string){
	let parentNodeId: string | null = null;
	if(parentId !== null){
		const parentFolder = await nodeRepo.findOwnedFolder(parentId, userId);
		if(!parentFolder)
			throw new AppError('Parent folder is not found', 404);
		parentNodeId = parentFolder.id;
	}
	try {
		return await fileRepo.findAll(parentNodeId, userId);
	} catch (err: Error | any) {
		console.error('Error', err, ', message:', err?.message);
		throw err;
	}
}

async function renameFile(id: string, newName: string, userId: string){
	const trimmedName = newName?.trim();
	if(!trimmedName)
		throw new AppError('File name is empty or invalid', 400);

	const file = await fileRepo.findById(id, userId);
	if(!file)
		throw new AppError('File not found', 404);

	const oldName = file.name;
	const fileData = await fileRepo.renameFile(id, trimmedName, userId);
	
	try {
		await nodeRepo.renameNode(id, trimmedName, userId);
	} catch (err: Error | any) {
		await fileRepo.renameFile(id, oldName, userId).catch((cleanupErr: Error | any) => {
			console.error('Error during rename', cleanupErr, ', message:', cleanupErr?.message);
		});
		throw err;
	}
	return fileData;
}

export default { upload, getFileById, deleteById, getAllFiles, renameFile };