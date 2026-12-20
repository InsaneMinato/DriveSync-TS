import Router from 'express';
import z from 'zod';
import authController from '../controllers/auth.controller';
import { validate } from "../middlewares/validate";
import { requireAuth } from '../middlewares/requireAuth';

export const authRouter = Router();

const registerSchema = z.object({
    username: z.string().min(3, 'Nom d\'utilisateur : 3 caractères minimum').max(30),
    email: z.email('Email invalide').toLowerCase(),
    password: z.string().min(8, 'Mot de passe : 8 caractères minimum').max(72),
});

const loginSchema = z.object({
    email: z.email('Email invalide').toLowerCase(),
    password: z.string().min(1, 'Mot de passe requis'),
});

authRouter.post('/register', validate(registerSchema), authController.register);
authRouter.post('/login', validate(loginSchema), authController.login);
authRouter.get('/me', requireAuth, authController.currentUser);
authRouter.post('/logout', authController.logout);
