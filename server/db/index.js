// server/db/index.js
import pkg from 'pg';
import dotenv from 'dotenv';
dotenv.config();
// dotenv.config({ path: '.env.local' });

const { Pool } = pkg;

const isProduction = process.env.NODE_ENV === 'production';

const pool = new Pool({
  user: process.env.PGUSER,
  host: process.env.PGHOST,
  database: process.env.PGDATABASE,
  password: process.env.PGPASSWORD,
  port: process.env.PGPORT,
  options: '-c search_path=public',
   ssl: {
    rejectUnauthorized: false, 
    require: true              
  }
});

export default pool;

