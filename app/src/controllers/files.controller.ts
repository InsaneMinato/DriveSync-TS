import fileServices from '../services/files.services';
import { Request, Response } from 'express';
import AppError from '../utils/AppError.js';

async function upload(req: Request, res: Response){
    try {
        const { name, file, parentId } = req.body;
        const uploadedFile = await fileServices.upload(file, name, res.locals.userId, parentId ?? null);
        if (!uploadedFile) throw new AppError('Dossier introuvable', 404);
        res.status(201).json({
            id: uploadedFile.id,
            content: uploadedFile.file.toString('base64'),
            encoding: 'base64'
        });
    } catch (err: Error | any) {
        res.status(err?.status || 500).json({ message: err?.message || 'Internal Server Error' });
    }
}

async function getFileById(req: Request, res: Response){
    try {
        const { id } = req.params;
        if (typeof id !== 'string') throw new AppError('Identifiant de fichier invalide', 400);
        const file = await fileServices.getFileById(id, res.locals.userId);
        if (!file) throw new AppError('Fichier introuvable', 404);
        res.status(200).json({
            name: file.name,
            content: file.file.toString('base64'),
            encoding: 'base64',
            created_at: file.created_at,
        });
    } catch (err: Error | any) {
        res.status(err?.status || 500).json({ message: err?.message || 'Internal Server Error' });
    }
}

async function deleteById(req: Request, res: Response){
    try {
        const { id } = req.params;
        if (typeof id !== 'string') throw new AppError('Identifiant de fichier invalide', 400);
        const file = await fileServices.deleteById(id, res.locals.userId);
        if (!file) throw new AppError('Fichier introuvable', 404);
        res.sendStatus(204);
    } catch (err: Error | any) {
        res.status(err?.status || 500).json({ message: err?.message || 'Internal Server Error' });
    }
}

async function getAllFiles(req: Request, res: Response){
    try {
        const parentId = typeof req.query.parentId === 'string' ? req.query.parentId : null;
        const files = await fileServices.getAllFiles(parentId || null, res.locals.userId);
        if (!files) throw new AppError('Dossier introuvable', 404);
        res.status(200).json(files);
    } catch (err: Error | any) {
        res.status(err?.status || 500).json({ message: err?.message || 'Internal Server Error' });
    }
}

async function renameFile(req: Request, res: Response){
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
    } catch (err: Error | any) {
        res.status(err?.status || 500).json({ message: err?.message || 'Internal Server Error' });
    }
}

export default { upload, getFileById, deleteById, getAllFiles, renameFile };