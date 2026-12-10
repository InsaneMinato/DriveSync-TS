export default function errorHandler(err: any, req: any, res: any) {
    const { isProduction } = require('../config/env');
    const status = err.status || 500;
    if (status >= 500) console.error(err);

    let message = err.message;
    if (status >= 500) message = 'Erreur interne';

    const response: { message: string; stack?: string } = { message };
    if (!isProduction) {
        response.stack = err.stack;
    }
    res.status(status).json(response);
}
