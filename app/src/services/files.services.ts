import fileRepo from '../repositories/file.repository';
import nodeRepo from '../repositories/nodes.repository';

async function upload(file: { buffer: Buffer; size: number }, name: string, userId: string, parentId: string | null){
    try {
        if (parentId && !await nodeRepo.findOwnedFolder(parentId, userId)) {
            return null;
        }

        const fileData = await fileRepo.upload(file.buffer.toString('base64'), name);
        await nodeRepo.insert("file", name, parentId, userId, fileData.id);
        return fileData;
    } catch (err: Error | any) {
        console.error('Error', err, ', message:', err?.message);
        throw err;
    }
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