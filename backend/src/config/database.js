import pg from 'pg';
import 'dotenv/config'; 

const { Pool } = pg; 

if (!process.env.DATABASE_URL) {
  throw new Error("DATABASE_URL is required");
}

 export const pool = new Pool({
    connectionString: process.env.DATABASE_URL,
    max: 10, // maximum number of clients in the pool
    idleTimeoutMillis: 30000, // close idle clients after 30 seconds
    connectionTimeoutMillis: 2000, // return an error after 2 seconds if connection could not be established
    ssl:process.env.PGSSL === 'true' ? { rejectUnauthorized: false } : false, // Use SSL if PGS_SL is set to true
 });

  // Handle unexpected errors on idle pooled connections. 
  pool.on('error', (error) => {    
    console.error('Unexpected PostgreSQL error:', error); 
});

export async function checkDatabaseConnection() {
    await pool.query('SELECT 1'); // Simple query to check the connection
}