// server/db.ts
import { Pool } from 'pg';
import dotenv from 'dotenv';

dotenv.config(); // This loads the variables from your .env file

const pool = new Pool({
  user: process.env.PG_USER,
  host: process.env.PG_HOST,
  database: process.env.PG_DATABASE,
  password: process.env.PG_PASSWORD,
  port: parseInt(process.env.PG_PORT || '5432'),
});

// A test to see if the connection is working when the server starts
pool.query('SELECT NOW()', (err, res) => {
  if (err) {
    console.error('🔴 Database connection error:', err.stack);
  } else {
    console.log('🟢 Database connected successfully at:', res.rows[0].now);
  }
});

export default {
  query: (text: string, params?: any[]) => pool.query(text, params),
};