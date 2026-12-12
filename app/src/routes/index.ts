import Router from "express";
import {authRouter} from "./auth.routes";
import fileRouter from "./files.routes";
import folderRouter from "./folder.routes";

export const routes = Router();
routes.use('/auth', authRouter);
routes.use('/files', fileRouter);
routes.use('/folders', folderRouter);