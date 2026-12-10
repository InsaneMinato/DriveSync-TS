import Router from 'express';
import z from 'zod';
import authController from '../controllers/auth.controller';
import validate from "../middlewares/validate";
//import asyncHandler from "../middlewares/asyncHandler";

const router = Router();


const registerSchema = z.object({
    username: z.string().min(3, 'Nom d\'utilisateur : 3 caractères minimum').max(30),
    email: z.email('Email invalide').toLowerCase(),
    password: z.string().min(8, 'Mot de passe : 8 caractères minimum').max(72),
});

const loginSchema = z.object({
    email: z.email('Email invalide').toLowerCase(),
    password: z.string().min(1, 'Mot de passe requis'),
});

//router.post('/register', validate(registerSchema), asyncHandler(authController.register))
//router.post('/login', validate(loginSchema), asyncHandler(authController.login))
//router.post('/logout', asyncHandler(authController.logout))

export default router;