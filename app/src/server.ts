import app from './app';
import env from './config/env';
import pool from './config/db';
import * as fs from "node:fs";

async function runServer() {
    pool.connect((err) => {
        if (err) {
            console.error('Erreur de connexion à la base de données', err);
            process.exit(1);
        }
        console.log('Connexion à la base de données réussie');
    });
    pool.query(fs.readFileSync('./db/schema.sql', 'utf-8'), (err) => {
        if (err) {
            console.error('Erreur lors de l\'exécution du script de schéma', err);
            process.exit(1);
        }
        console.log('Script de schéma exécuté avec succès');
    });
    const server = app.listen(env.port, () => {
        console.log(`DriveSync démarré sur http://localhost:${env.port}`);
    });

    process.on('SIGTERM', async () => {
        server.close();
        await pool.end();
    });
}

runServer();

