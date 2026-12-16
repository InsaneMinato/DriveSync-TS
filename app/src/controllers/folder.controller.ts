import folderServices from '../services/folder.services.js';
import { NextFunction, Request, Response } from 'express';
import AppError from '../utils/AppError.js';

async function createFolder(req: Request, res: Response, next: NextFunction) {
    try {
        const {name, parentId} = req.body;
        const folder = await folderServices.createFolder(name, parentId || null, res.locals.userId);
        if (!folder) {
            throw new AppError('Parent folder not found', 404);
        }
        res.status(201).json(folder);
    } catch (err) {
        next(err);
    }
}

async function getFolderById(req: Request, res: Response, next: NextFunction) {
    try {
        const { id } = req.params;
        if (typeof id !== 'string') {
            throw new AppError('Invalid folder ID', 400);
        }
        const folder = await folderServices.getFolderById(id, res.locals.userId);
        if (!folder) {
            throw new AppError('Folder not found', 404);
        }
        res.status(200).json(folder);
    } catch (err) {
        next(err);
    }
}

async function getAllFolders(req: Request, res: Response, next: NextFunction) {
    try {
        const parentId = req.query.parentId as string || null;
        const folders = await folderServices.getAllFolders(parentId, res.locals.userId);
        if (!folders) {
            throw new AppError('Parent folder not found', 404);
        }
        res.status(200).json(folders);
    } catch (err) {
        next(err);
    }
}

async function deleteFolder(req: Request, res: Response, next: NextFunction) {
    try {
        const { id } = req.params;
        if (typeof id !== 'string') {
            throw new AppError('Invalid folder ID', 400);
        }
        const deletedFolder = await folderServices.deleteFolder(id, res.locals.userId);
        if (!deletedFolder) {
            throw new AppError('Folder not found', 404);
        }
        res.sendStatus(204);
    } catch (err) {
        next(err);
    }
}

async function renameFolder(req: Request, res: Response, next: NextFunction) {
    try {
        const { id } = req.params;
        const { name } = req.body;
        if (typeof id !== 'string') {
            throw new AppError('Invalid folder ID', 400);
        }
        if (typeof name !== 'string') {
            throw new AppError('Invalid folder name', 400);
        }
        const renamedFolder = await folderServices.renameFolder(id, name, res.locals.userId);
        if (!renamedFolder) {
            throw new AppError('Folder not found', 404);
        }
        res.status(200).json(renamedFolder);
    } catch (err) {
        next(err);
    }
}

export default { createFolder, getFolderById, getAllFolders, deleteFolder, renameFolder };
