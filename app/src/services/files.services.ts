import fileRepo from '../repositories/file.repository';
import nodeRepo from '../repositories/nodes.repository';
import AppError from "../utils/AppError";

async function upload(file: { buffer: Buffer; size: number }, name: string, userId: string, parentId: string | null){
    if(!file?.buffer?.length)
        throw new AppError('File is empty', 400);
    const trimmedName = name?.trim();
    if(!trimmedName)
        throw new AppError('File name is empty', 400);
    if(!parentId)
        throw new AppError('Parent folder is not found', 400);
    const parentFolder = await nodeRepo.findOwnedFolder(parentId, userId);
    if(!parentFolder)
        throw new AppError('Parent folder is not found', 400);
    const fileData = await fileRepo.upload(file.buffer, trimmedName);
}

async function getFileById(id: string, userId: string){
    try {
        return await fileRepo.findById(id, userId);
    } catch (err: Error | any) {
        console.error('Error', err, ', message:', err?.message);
        throw err;
    }
}

async function deleteById(id: string, userId: string){
    try {
        return await fileRepo.deleteById(id, userId);
    } catch (err: Error | any) {
        console.error('Error', err, ', message:', err?.message);
        throw err;
    }
}

async function getAllFiles(parentId: string | null, userId: string){
    try {
        if (parentId && !await nodeRepo.findOwnedFolder(parentId, userId)) {
            return null;
        }
        return await fileRepo.findAll(parentId, userId);
    } catch (err: Error | any) {
        console.error('Error', err, ', message:', err?.message);
        throw err;
    }
}

export default { upload, getFileById, deleteById, getAllFiles };