import { Router } from 'express';
import { z } from 'zod';
import { validate } from '../middlewares/validate';
import { requireAuth } from '../middlewares/requireAuth';
import folderController from "../controllers/folder.controller";
const router = Router();

router.use(requireAuth);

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

router.post('/', validate(folderSchema), folderController.createFolder);
router.get('/', validate(folderListSchema, 'query'), folderController.getAllFolders);
router.get('/:id', validate(folderIdSchema, 'params'), folderController.getFolderById);

export default router;