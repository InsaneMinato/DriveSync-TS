import jwt from 'jsonwebtoken';
import env from '../config/env';
import AppError from '../utils/AppError';
import { Request, Response } from 'express';

export function requireAuth(req: Request, res: Response, next: any) {
    const token: any = req.cookies?.token;
    if(!token){
        return next(new AppError('Authentification requise', 401))
    }

    try{
        const payload = jwt.verify(token, env.jwtSecret);
        if(typeof payload === 'string' || typeof payload.sub?.toString() !== 'string'){
            console.error('Payload is not an object or sub is not a string:', payload.sub);
            return next(new AppError('Token invalide', 401));
        }
        res.locals.userId = payload.sub;
        return next();
    } catch (error) {
        if(error instanceof jwt.JsonWebTokenError){
            return next(new AppError('Token invalide ou expiré', 401));
        }
        return next(error);
    }
}