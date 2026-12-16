import { Router } from 'express';
import multer from 'multer';
import { z } from 'zod';
import { validate } from '../middlewares/validate';
import { requireAuth } from '../middlewares/requireAuth';
import fileController  from '../controllers/files.controller';

const fileRouter = Router();

fileRouter.use(requireAuth);

const upload = multer({ storage: multer.memoryStorage() });

const fileUploadSchema = z.object({
    name: z.string().trim().min(1, 'Nom de fichier requis'),
    parentId: z.uuid().optional(),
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

fileRouter.post('/upload', upload.single('file'), validate(fileUploadSchema), fileController.upload);
fileRouter.get('/files', validate(fileListSchema, 'query'), fileController.getAllFiles);
fileRouter.patch('/:id', validate(fileIdSchema, 'params'), validate(renameFileSchema), fileController.renameFile);
fileRouter.get('/:id', validate(fileIdSchema, 'params'), fileController.getFileById);
fileRouter.delete('/:id', validate(fileIdSchema, 'params'), fileController.deleteById);

export default fileRouter;