import AppError from '../utils/AppError';
import { z } from 'zod';

type ValidationSource = 'body' | 'params' | 'query';

export function validate(schema: z.ZodTypeAny, source: ValidationSource = 'body') {
    return function validateMiddleware(req: any, res: any, next: any) {
        const input = req[source];
        const result = schema.safeParse(input);
        if(!result.success) {
            const message = result.error.issues[0].message;
            return next(new AppError(message, 400));
        }

        if (source === 'body') {
            req.body = result.data;
        }
        next();
    }
}