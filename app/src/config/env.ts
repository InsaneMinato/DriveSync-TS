import path from 'path';
import dotenv from 'dotenv';

dotenv.config({ path: path.join(__dirname, '../../../.env') });

const port = Number(process.env.PORT) || 3000;


const db = {
    host: process.env.DB_HOST,
    port: Number(process.env.DB_PORT),
    database: process.env.DB_NAME,
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
};

const tokenExpiresInSeconds = Number(process.env.TOKEN_EXPIRES_IN) || 3600;
const storageDir = process.env.STORAGE_DIR || './storage';
const isProduction = process.env.NODE_ENV === 'production';

export default { port, db, tokenExpiresInSeconds, storageDir, isProduction };