import app from './app';
import { port } from './config/env';
const pool = require('./config/db');

const server = app.listen(port, () => {
    console.log(`DriveSync démarré sur http://localhost:${port}`);
});

process.on('SIGTERM', async () => {
    server.close();
    await pool.end();
});