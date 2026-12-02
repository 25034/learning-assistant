import bcrypt from 'bcrypt';
import { pool } from '../config/db.ts';

export interface User {
  id: string;
  username: string;
}

const SALT_ROUNDS = 12;
const DUMMY_HASH = '$2b$12$jh6Airl6VBouQrxAFKXUfOxaroE0sIhCuXwR3xgCjogXM1KUn4C1K';

export async function verifyCredentials(
  username: string,
  password: string
): Promise<User | null> {
  const normalizedUsername = username.toLowerCase().trim();

  const result = await pool.query<{
    id: string;
    username: string;
    password_hash: string;
  }>(
    'SELECT id, username, password_hash FROM users WHERE username = $1',
    [normalizedUsername]
  );

  const user = result.rows[0];
  const hashToCompare = user ? user.password_hash : DUMMY_HASH;
  const isValid = await bcrypt.compare(password, hashToCompare);

  if (!user || !isValid) {
    return null;
  }

  return { id: user.id, username: user.username };
}

export async function registerUser(
  username: string,
  password: string
): Promise<User | null> {
  const normalizedUsername = username.toLowerCase().trim();

  const existingUser = await pool.query(
    'SELECT id FROM users WHERE username = $1',
    [normalizedUsername]
  );

  if (existingUser.rows.length > 0) {
    return null; // Username already taken
  }

  const passwordHash = await bcrypt.hash(password, SALT_ROUNDS);

  const result = await pool.query<User>(
    'INSERT INTO users (username, password_hash) VALUES ($1, $2) RETURNING id, username',
    [normalizedUsername, passwordHash]
  );

  const user = result.rows[0];
  if (!user) {
    throw new Error('Failed to create user');
  }

  return user;
}

export async function getUsername(userId: string): Promise<{ username: string } | null> {
  const result = await pool.query<{ username: string }>(
    'SELECT username FROM users WHERE id = $1',
    [userId]
  );
  const user = result.rows[0];

  if (!user) {
    return null;
  }

  return { username: user.username }
}
