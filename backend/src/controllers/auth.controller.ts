import authService from "../services/auth.service";
import env from "../config/env";

const cookieOptions = {
    httpOnly: true,
    sameSite: 'lax',
    secure: env.isProduction,
    maxAge: 7 * 24 * 60 * 60 * 1000
};

async function register(req: any, res: any) {
    const {username, email, password} = req.body;
    const user = await authService.register(username, email, password);
    res.status(201).json(user);
}

async function login(req: any, res: any) {
    const {email, password} = req.body;
    const { user, token } = await authService.login(email, password);
    res.status(200).cookie('token', token, cookieOptions).json(user);
}

async function logout(req: any, res: any) {
    res.clearCookie('token', cookieOptions);
    res.status(204).end();
}

export default { register, login, logout };