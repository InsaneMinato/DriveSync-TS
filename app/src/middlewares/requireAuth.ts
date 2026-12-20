import userRepo from '../repositories/user.repository';
import AppError from '../utils/AppError';
import { Request, Response } from 'express';

export async function requireAuth(req: Request, res: Response, next: any) {
    const token = req.cookies?.token;
    if(!token){
        return next(new AppError('Authentification requise', 401))
    }

    try{
        const session = await userRepo.findToken(token);
        if(!session || session.expires_at.getTime() <= Date.now()){
            return next(new AppError('Token invalide ou expiré', 401));
        }
        res.locals.userId = session.user_id;
        return next();
    } catch (error) {
        return next(error);
    }
}