import { pool } from "../config/db.ts"
import type { TopicUpdate } from "../types/adminSchema.ts";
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

export async function updateTopic(
  id: string,
  changes: TopicUpdate
): Promise<Topic> {
  if (changes.name !== undefined) {
    const exists = await pool.query(
      'SELECT id FROM topics WHERE name = $1 AND id <> $2',
      [changes.name, id]
    );
    if (exists.rows.length > 0) {
      throw new HttpError(409, 'Topic already registered');
    }
  }

  const result = await pool.query<Topic>(
    'UPDATE topics SET name = COALESCE($2, name), is_active = COALESCE($3, is_active) WHERE id = $1 RETURNING id, name, is_active',
    [id, changes.name ?? null, changes.is_active ?? null]
  );

  const topic = result.rows[0];
  if (!topic) {
    throw new HttpError(404, 'Topic not found');
  }

  return topic;
}












