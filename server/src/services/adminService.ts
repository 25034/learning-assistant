import { pool } from "../config/db.ts"
import { HttpError } from "../utils/HttpError.ts";

export interface Topic {
  id: string;
  name: string;
  is_active: boolean;
}

export async function listTopics(): Promise<Topic[] | null> {
  const result = await pool.query<Topic>(
    'SELECT id, name, is_active FROM topics ORDER BY name'
  );

  return result.rows;
}

export async function createTopic(
  rawName: string,
): Promise<Topic | null> {
  const name = rawName.trim();
  if (!name) {
    throw new HttpError(400, 'Name cannot be empty');
  }

  const existingTopic = await pool.query(
    'SELECT id FROM topics WHERE name = $1',
    [name]
  );

  if (existingTopic.rows.length > 0) {
    throw new HttpError(409, 'Topic already registered');
  }

  const result = await pool.query<Topic>(
    'INSERT INTO topics (name) VALUES ($1) RETURNING id, name, is_active',
    [name]
  );

  const topic = result.rows[0];
  if (!topic) {
    throw new Error('Failed to create topic');
  }

  return topic;

}
