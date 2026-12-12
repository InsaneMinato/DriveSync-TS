import bcrypt from 'bcrypt';
import userRepo from '../repositories/user.repository';
import jwt from 'jsonwebtoken';
import AppError from '../utils/AppError';
import env from '../config/env';

async function register(username: string, email: string, password: string) {
    const passwordHash = await bcrypt.hash(password, 12);
    try {
        return await userRepo.create(username, email, passwordHash);
    } catch (err: any) {
        if(err.code === '23505') throw new AppError('Email already exists', 409);
        console.log("Error", err, ", message: ", err.message);
        throw err;
    }
}

async function login(email: string, password: string) {
    const user = await userRepo.findByEmail(email);
    const ok = user && await bcrypt.compare(password, user.password_hash);

    if(!ok) throw new AppError('Email ou mot de passe incorrect', 401);

    const token = jwt.sign({ sub: user.id }, env.jwtSecret, { expiresIn: '1h' });
    const { password_hash, ...safeUser } = user;
    return { user: safeUser, token };
}

export default { register, login };