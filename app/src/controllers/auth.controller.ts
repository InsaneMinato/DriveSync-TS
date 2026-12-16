import authService from "../services/auth.service";
import env from "../config/env";
import {CookieOptions, NextFunction, Request, Response} from "express";

const cookieOptions: CookieOptions= {
    httpOnly: true,
    sameSite: 'lax',
    secure: env.isProduction,
    maxAge: 7 * 24 * 60 * 60 * 1000
};

async function register(req: Request, res: Response, next: NextFunction) {
    const {username, email, password} = req.body;
    try {
        const user = await authService.register(username, email, password);
        res.status(201).json(user);
    } catch (err) {
        next(err);
    }
}

async function login(req: Request, res: Response, next: NextFunction) {
    const {email, password} = req.body;
    try {
        const { user, token } = await authService.login(email, password);
        res.status(200).cookie('token', token, cookieOptions).json(user);
    } catch (err) {
        next(err);
    }
}

async function logout(req: Request, res: Response) {
    res.clearCookie('token', cookieOptions);
    res.status(204).end();
}

export default { register, login, logout };