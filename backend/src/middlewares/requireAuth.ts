import jwt from 'jsonwebtoken';
import { jwtSecret } from '../config/env';
import AppError from '../utils/AppError';

function requireAuth(req: any, res: any, next: any) {
    const token: any = req.cookies?.token;
    if(!token){
        return next(new AppError('Authentification requise', 401))
    }

    try{
        const payload = jwt.verify(token, jwtSecret);
        if(typeof payload === 'string' || typeof payload.sub !== 'string'){
            return next(new AppError('Token invalide', 401));
        }
    } catch (error) {
        if(error instanceof jwt.JsonWebTokenError){
            return next(new AppError('Token invalide ou expiré', 401));
        }
        return next(error);
    }
}

export default requireAuth;