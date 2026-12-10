import { Pool } from 'pg';
import { db } from './env';

const pool = new Pool(db);

export default pool;
