import AppError from '../utils/AppError';

function validate(schema: any, source?: 'body'){
    return function validateMiddleware(req: any, res: any, next: any) {
        let input = req[source || 'body'];
        if(source === 'body' && req.file) {
            input = {...req.body, file: req.file};
        }
        const result = schema.safeParse(input);
        if(!result.success) {
            const message = result.error.issues[0].message;
            return next(new AppError(message, 400));
        }

        if(source === 'body') {
            req.body = result.data;
        } else {
            req.query = result.data;
        }
        next();
    }
}

export default validate;