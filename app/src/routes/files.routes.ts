import { Router } from 'express';
import multer from 'multer';
import { z } from 'zod';
import { validate } from '../middlewares/validate';
import { requireAuth } from '../middlewares/requireAuth';
import fileController  from '../controllers/files.controller';

const fileRouter = Router();

fileRouter.use(requireAuth);

const MAX_SIZE = 5 * 1024 * 1024;
const upload = multer({ storage: multer.memoryStorage() });

const FileUploadSchema = z.object({
    file: z.object({
        buffer: z.instanceof(Buffer),
        size: z.number().max(MAX_SIZE, "Fichier trop grand : Max 5 Mo"),
    }),
    name: z.string().min(3, "Nom du fichier : 3 caractères minimum"),
    parentId: z.uuid("L'id du parent doit être un UUID").optional(),
});

const fileIdSchema = z.object({
    id: z.uuid(),
})

const fileListSchema = z.object({
    parentId: z.uuid().optional(),
});

const renameFileSchema = z.object({
    name: z.string().trim().min(1, 'Le nom du fichier est requis'),
});

fileRouter.post('/upload', upload.single('fichier'), validate(FileUploadSchema), fileController.upload);
fileRouter.get('/files', validate(fileListSchema, 'query'), fileController.getAllFiles);
fileRouter.patch('/:id', validate(fileIdSchema, 'params'), validate(renameFileSchema), fileController.renameFile);
fileRouter.get('/:id', validate(fileIdSchema, 'params'), fileController.getFileById);
fileRouter.delete('/:id', validate(fileIdSchema, 'params'), fileController.deleteById);

export default fileRouter;