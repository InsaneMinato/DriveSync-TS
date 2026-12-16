import fileServices from '../services/files.services';
import { NextFunction, Request, Response } from 'express';
import AppError from '../utils/AppError.js';

async function upload(req: Request, res: Response, next: NextFunction){
    if (!req.file) {
        return next(new AppError('Fichier manquant', 400));
    }
    try {
        const { name, parentId } = req.body;
        const uploadedFile = await fileServices.upload(req.file.buffer, req.file.size, name, res.locals.userId, parentId ?? null);
        if (!uploadedFile) throw new AppError('Dossier introuvable', 404);
        res.status(201).json({
            id: uploadedFile.id,
            content: uploadedFile.data.toString('base64'),
            encoding: 'base64'
        });
    } catch (err) {
        next(err);
    }
}

async function getFileById(req: Request, res: Response, next: NextFunction){
    try {
        const { id } = req.params;
        if (typeof id !== 'string') throw new AppError('Identifiant de fichier invalide', 400);
        const file = await fileServices.getFileById(id, res.locals.userId);
        if (!file) throw new AppError('Fichier introuvable', 404);
        res.status(200).json({
            name: file.name,
            content: file.data.toString('base64'),
            encoding: 'base64',
            created_at: file.created_at,
        });
    } catch (err) {
        next(err);
    }
}

async function deleteById(req: Request, res: Response, next: NextFunction){
    try {
        const { id } = req.params;
        if (typeof id !== 'string') throw new AppError('Identifiant de fichier invalide', 400);
        const file = await fileServices.deleteById(id, res.locals.userId);
        if (!file) throw new AppError('Fichier introuvable', 404);
        res.sendStatus(204);
    } catch (err) {
        next(err);
    }
}

async function getAllFiles(req: Request, res: Response, next: NextFunction){
    try {
        const parentId = typeof req.query.parentId === 'string' ? req.query.parentId : null;
        const files = await fileServices.getAllFiles(parentId || null, res.locals.userId);
        if (!files) throw new AppError('Dossier introuvable', 404);
        res.status(200).json(files);
    } catch (err) {
        next(err);
    }
}

async function renameFile(req: Request, res: Response, next: NextFunction){
    try {
        const { id } = req.params;
        const { name } = req.body;
        if (typeof id !== 'string') 
            throw new AppError('Identifiant de fichier invalide', 400);

        if (typeof name !== 'string') 
            throw new AppError('Nom de fichier invalide', 400);

        const file = await fileServices.renameFile(id, name, res.locals.userId);
        if (!file) 
            throw new AppError('Fichier introuvable', 404);

        res.status(200).json(file);
    } catch (err) {
        next(err);
    }
}

export default { upload, getFileById, deleteById, getAllFiles, renameFile };