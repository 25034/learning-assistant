import bcrypt from 'bcrypt';
import { pool } from '../config/db.ts';
import type { Role } from '../middleware/requireRole.ts';
import { HttpError } from '../utils/HttpError.ts';

export interface User {
  id: string;
  username: string;
  role: Role;
}

interface UserDb extends User {
  password_hash: string;
}

const SALT_ROUNDS = 12;
const DUMMY_HASH = '$2b$12$jh6Airl6VBouQrxAFKXUfOxaroE0sIhCuXwR3xgCjogXM1KUn4C1K';

export async function verifyCredentials(
  username: string,
  password: string
): Promise<User> {
  const normalizedUsername = username.toLowerCase().trim();

  const result = await pool.query<UserDb>(
    'SELECT id, username, role, password_hash FROM users WHERE username = $1',
    [normalizedUsername]
  );

  const user = result.rows[0];
  const hashToCompare = user ? user.password_hash : DUMMY_HASH;
  const isValid = await bcrypt.compare(password, hashToCompare);

  if (!user || !isValid) {
    throw new HttpError(401, 'Invalid credentials');
  }

  return { id: user.id, username: user.username, role: user.role };
}

export async function registerUser(
  username: string,
  password: string
): Promise<User> {
  const normalizedUsername = username.toLowerCase().trim();

  const existingUser = await pool.query(
    'SELECT id FROM users WHERE username = $1',
    [normalizedUsername]
  );

  if (existingUser.rows.length > 0) {
    throw new HttpError(409, 'Username already registered');
  }

  const passwordHash = await bcrypt.hash(password, SALT_ROUNDS);

  const result = await pool.query<User>(
    'INSERT INTO users (username, password_hash) VALUES ($1, $2) RETURNING id, username, role',
    [normalizedUsername, passwordHash]
  );

  const user = result.rows[0];
  if (!user) {
    throw new Error('Failed to create user');
  }

  return user;
}

export async function getUserById(userId: string): Promise<User | null> {
  const result = await pool.query<User>(
    'SELECT id, username, role FROM users WHERE id = $1',
    [userId]
  );
  const user = result.rows[0];

  if (!user) {
    return null;
  }

  return user ?? null;
}
