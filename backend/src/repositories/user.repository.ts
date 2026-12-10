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

export default {create, findByEmail};