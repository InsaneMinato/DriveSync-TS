import folderServices from '../services/folder.services.js';
import { Request, Response } from 'express';

async function createFolder(req: Request, res: Response) {
    try {
        const {name, parentId} = req.body;
        const folder = await folderServices.createFolder(name, parentId || null, res.locals.userId);
        if (!folder) {
            return res.status(404).json({ message: 'Parent folder not found' });
        }
        res.status(201).json(folder);
    } catch (err: Error | any) {
        res.status(err?.status || 500).json({ message: err?.message || 'Internal Server Error' });
    }
}

async function getFolderById(req: Request, res: Response) {
    try {
        const { id } = req.params;
        if (typeof id !== 'string') {
            return res.status(400).json({ message: 'Invalid folder ID' });
        }
        const folder = await folderServices.getFolderById(id, res.locals.userId);
        if (!folder) {
            return res.status(404).json({ message: 'Folder not found' });
        }
        res.status(200).json(folder);
    } catch (err: Error | any) {
        res.status(err?.status || 500).json({ message: err?.message || 'Internal Server Error' });
    }
}

async function getAllFolders(req: Request, res: Response) {
    try {
        const parentId = typeof req.query.parentId === 'string' ? req.query.parentId : null;
        const folders = await folderServices.getAllFolders(parentId, res.locals.userId);
        if (!folders) {
            return res.status(404).json({ message: 'Parent folder not found' });
        }
        res.status(200).json(folders);
    } catch (err: Error | any) {
        res.status(err?.status || 500).json({ message: err?.message || 'Internal Server Error' });
    }
}

async function deleteFolder(req: Request, res: Response) {
    try {
        const { id } = req.params;
        if (typeof id !== 'string') {
            return res.status(400).json({ message: 'Invalid folder ID' });
        }
        const deletedFolder = await folderServices.deleteFolder(id, res.locals.userId);
        if (!deletedFolder) {
            return res.status(404).json({ message: 'Folder not found' });
        }
        res.sendStatus(204);
    } catch (err: Error | any) {
        res.status(err?.status || 500).json({ message: err?.message || 'Internal Server Error' });
    }
}

async function renameFolder(req: Request, res: Response) {
    try {
        const { id } = req.params;
        const { name } = req.body;
        if (typeof id !== 'string') {
            return res.status(400).json({ message: 'Invalid folder ID' });
        }
        if (typeof name !== 'string') {
            return res.status(400).json({ message: 'Invalid folder name' });
        }
        const renamedFolder = await folderServices.renameFolder(id, name, res.locals.userId);
        if (!renamedFolder) {
            return res.status(404).json({ message: 'Folder not found' });
        }
        res.status(200).json(renamedFolder);
    } catch (err: Error | any) {
        res.status(err?.status || 500).json({ message: err?.message || 'Internal Server Error' });
    }
}

export default { createFolder, getFolderById, getAllFolders, deleteFolder, renameFolder };
