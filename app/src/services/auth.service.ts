import bcrypt from 'bcrypt';
import userRepo from '../repositories/user.repository';
import AppError from '../utils/AppError';
import env from '../config/env';
import { randomBytes } from 'node:crypto';

async function register(username: string, email: string, password: string) {
    const passwordHash = await bcrypt.hash(password, 12);
    try {
        return await userRepo.create(username, email, passwordHash);
    } catch (err: any) {
        if(err.code === '23505') throw new AppError('Email or username already exists', 409);
        console.log("Error", err, ", message: ", err.message);
        throw err;
    }
}

async function login(email: string, password: string) {
    const user = await userRepo.findByEmail(email);
    const ok = user && await bcrypt.compare(password, user.password_hash);
    if(!ok) throw new AppError('Email ou mot de passe incorrect', 401);

    const token = randomBytes(32).toString('hex');
    await userRepo.createToken(user.id, token, new Date(Date.now() + env.tokenExpiresInSeconds * 1000));
    const { password_hash, ...safeUser } = user;
    return { user: safeUser, token };
}

async function getUserById(userId: string) {
    const user = await userRepo.findById(userId);
    if (!user) throw new AppError('Authentification requise', 401);
    return user;
}

async function logout(token: string) {
    await userRepo.deleteToken(token);
}

export default { register, login, getUserById, logout };