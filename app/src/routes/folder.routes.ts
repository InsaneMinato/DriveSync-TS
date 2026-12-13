import { Router } from 'express';
import { z } from 'zod';
import { validate } from '../middlewares/validate';
import { requireAuth } from '../middlewares/requireAuth';
import folderController from "../controllers/folder.controller";
const folderRouter = Router();

folderRouter.use(requireAuth);

const folderSchema = z.object({
    name: z.string().trim().min(1, 'Le nom du dossier est requis'),
    parentId: z.uuid().optional(),
});

const folderIdSchema = z.object({
    id: z.uuid(),
});

const folderListSchema = z.object({
    parentId: z.uuid().optional(),
});

const renameFolderSchema = z.object({
    name: z.string().trim().min(1, 'Le nom du dossier est requis'),
});

folderRouter.post('/', validate(folderSchema), folderController.createFolder);
folderRouter.get('/', validate(folderListSchema, 'query'), folderController.getAllFolders);
folderRouter.patch('/:id', validate(folderIdSchema, 'params'), validate(renameFolderSchema), folderController.renameFolder);
folderRouter.delete('/:id', validate(folderIdSchema, 'params'), folderController.deleteFolder);
folderRouter.get('/:id', validate(folderIdSchema, 'params'), folderController.getFolderById);

export default folderRouter;