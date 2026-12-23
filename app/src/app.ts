import express from 'express';
import { routes } from './routes';
import path from 'path';
import cookieParser from 'cookie-parser';
import errorHandler from './middlewares/errorHandler';

const app = express();

app.use(express.json());
app.use(cookieParser());
app.use(express.static(path.join(__dirname, '../frontend/dist')));
app.use('/api', routes);
app.use(errorHandler);

export default app;