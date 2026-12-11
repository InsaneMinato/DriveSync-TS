import Router from "express";
import {authRouter} from "./auth.routes";

export const routes = Router();
routes.use('/auth', authRouter);