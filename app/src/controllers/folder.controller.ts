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
        const folder = await folderServices.getFolderById(id[0], res.locals.userId);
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
        const { parentId } = res.locals.query;
        const folders = await folderServices.getAllFolders(parentId, res.locals.userId);
        if (!folders) {
            return res.status(404).json({ message: 'Parent folder not found' });
        }
        res.status(200).json(folders);
    } catch (err: Error | any) {
        res.status(err?.status || 500).json({ message: err?.message || 'Internal Server Error' });
    }
}

export default { createFolder, getFolderById, getAllFolders };
