import app from './app';
import env from './config/env';
import pool from './config/db';

const server = app.listen(env.port, () => {
    console.log(`DriveSync démarré sur http://localhost:${env.port}`);
});

process.on('SIGTERM', async () => {
    server.close();
    await pool.end();
});