import connectPgSimple from "connect-pg-simple";
import session from "express-session";
import { Pool, type PoolClient } from "pg";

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

export async function withTransaction<T>(fn: (client: PoolClient) => Promise<T>): Promise<T> {
  const client = await pool.connect();
  try {
    await client.query("BEGIN");
    const result = await fn(client);
    await client.query("COMMIT");
    return result;
  } catch (err) {
    await client.query("ROLLBACK");
    throw err;
  } finally {
    client.release();
  }
}
