import pool from '../config/db';

async function create(username: string, email: string, passwordHash: any){
    const { rows } = await pool.query(
        'INSERT INTO users (username, email, password_hash) VALUES ($1, $2, $3) RETURNING id, username, email',
        [username, email, passwordHash]
    );
    return rows[0];
}

async function findByEmail(email: string) {
    const { rows } = await pool.query(
        'SELECT id, username, email, password_hash FROM users WHERE email = $1',
        [email]
    );
    return rows[0];
}

async function findById(userId: string) {
    const { rows } = await pool.query(
        'SELECT id, username, email FROM users WHERE id = $1',
        [userId]
    );
    return rows[0];
}

async function createToken(userId: string, token: string, expiresAt: Date) {
    const { rows } = await pool.query(
        'INSERT INTO tokens (user_id, token, expires_at) VALUES ($1, $2, $3) RETURNING id, user_id, token, expires_at',
        [userId, token, expiresAt]
    );
    return rows[0];
}

async function findToken(token: string) {
    const { rows } = await pool.query(
        'SELECT id, user_id, token, expires_at FROM tokens WHERE token = $1',
        [token]
    );
    return rows[0];
}

async function deleteToken(token: string) {
    await pool.query(
        'DELETE FROM tokens WHERE token = $1',
        [token]
    );
}

export default {create, findByEmail, findById, createToken, findToken, deleteToken};