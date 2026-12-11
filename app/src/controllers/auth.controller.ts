import authService from "../services/auth.service";
import env from "../config/env";
import {CookieOptions, Request, Response} from "express";
import AppError from "../utils/AppError";

const cookieOptions: CookieOptions= {
    httpOnly: true,
    sameSite: 'lax',
    secure: env.isProduction,
    maxAge: 7 * 24 * 60 * 60 * 1000
};

async function register(req: Request, res: Response) {
    const {username, email, password} = req.body;
    try {
        const user = await authService.register(username, email, password);
        res.status(201).json(user);
    } catch (err: AppError | any) {
        res.status(err.status || 500).json({ message: err.message || 'Internal Server Error' });
    }
}

async function login(req: Request, res: Response) {
    const {email, password} = req.body;
    try {
        const { user, token } = await authService.login(email, password);
        res.status(200).cookie('token', token, cookieOptions).json(user);
    } catch (err: AppError | any) {
        res.status(err.status || 500).json({ message: err.message || 'Internal Server Error' });
    }
}

async function logout(req: Request, res: Response) {
    res.clearCookie('token', cookieOptions);
    res.status(204).end();
}

export default { register, login, logout };