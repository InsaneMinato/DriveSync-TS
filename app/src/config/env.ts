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

const configuredJwtSecret = process.env.JWT_SECRET;
if (!configuredJwtSecret) {
    throw new Error('JWT_SECRET environment variable is required');
}
const jwtSecret: string = configuredJwtSecret;
const storageDir = process.env.STORAGE_DIR || './storage';
const isProduction = process.env.NODE_ENV === 'production';

export default { port, db, jwtSecret, storageDir, isProduction };