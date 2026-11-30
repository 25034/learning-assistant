import connectPgSimple from "connect-pg-simple";
import session from "express-session";
import { Pool } from "pg";

if (!process.env.DATABASE_URL) {
  throw new Error('database url is not set')
}

export const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
});

export const PgStore = connectPgSimple(session);

pool.on('error', (err) => {
  console.error("Unexpected postgres error", err)
});
