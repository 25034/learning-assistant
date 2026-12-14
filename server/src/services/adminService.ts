import { pool, withTransaction } from "../config/db.ts";
import type { QuestionInput, TopicUpdate } from "../types/adminSchema.ts";
import { HttpError } from "../utils/HttpError.ts";

export interface Topic {
  id: string;
  name: string;
  is_active: boolean;
}

export interface Question {
  id: string;
  topic_id: string;
  prompt: string;
  explanation: string | null;
  difficulty: number;
  is_active: boolean;
}

export interface Option {
  id: string;
  question_id: string;
  label: string;
  is_correct: boolean;
  display_order: number;
}

export interface QuestionWithOptions extends Question {
  options: Option[];
}

export async function getTopics(): Promise<Topic[]> {
  const result = await pool.query<Topic>(
    'SELECT id, name, is_active FROM topics ORDER BY name'
  );

  return result.rows;
}

export async function createTopic(
  name: string,
): Promise<Topic> {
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

export async function getQuestionsByTopic(
  topicId: string
): Promise<QuestionWithOptions[]> {
  const topic = await pool.query(
    'SELECT id FROM topics WHERE id = $1',
    [topicId]
  );

  if (topic.rows.length === 0) {
    throw new HttpError(404, 'Topic not found');
  }

  const questionsResult = await pool.query<Question>(
    'SELECT id, topic_id, prompt, explanation, difficulty, is_active FROM questions WHERE topic_id = $1 ORDER BY id DESC',
    [topicId]
  );

  const questions = questionsResult.rows;
  if (questions.length === 0) {
    return [];
  }

  const optionsResult = await pool.query<Option>(
    'SELECT id, question_id, label, is_correct, display_order FROM options WHERE question_id = ANY($1::bigint[]) ORDER BY display_order, id',
    [questions.map((q) => q.id)]
  );

  const optionsByQuestion = new Map<string, Option[]>();
  for (const option of optionsResult.rows) {
    const list = optionsByQuestion.get(option.question_id) ?? [];
    list.push(option);
    optionsByQuestion.set(option.question_id, list);
  }

  return questions.map((question) => ({
    ...question,
    options: optionsByQuestion.get(question.id) ?? [],
  }));
}

export async function createQuestion(
  topicId: string,
  input: QuestionInput
): Promise<QuestionWithOptions> {
  return withTransaction(async (client) => {
    const topic = await client.query(
      'SELECT id FROM topics WHERE id = $1',
      [topicId]
    );

    if (topic.rows.length === 0) {
      throw new HttpError(404, 'Topic not found');
    }

    const questionResult = await client.query<Question>(
      'INSERT INTO questions (topic_id, prompt, explanation, difficulty) VALUES ($1, $2, $3, $4) RETURNING id, topic_id, prompt, explanation, difficulty, is_active',
      [topicId, input.prompt, input.explanation ?? null, input.difficulty]
    );

    const question = questionResult.rows[0];

    if (!question) {
      throw new Error('Failed to create question');
    }

    const options: Option[] = [];
    for (const [index, option] of input.options.entries()) {
      const optionResult = await client.query<Option>(
        'INSERT INTO options (question_id, label, is_correct, display_order) VALUES ($1, $2, $3, $4) RETURNING id, question_id, label, is_correct, display_order',
        [question.id, option.label, option.is_correct, index]
      );

      const created = optionResult.rows[0];
      if (!created) {
        throw new Error('Failed to create option');
      }

      options.push(created);
    }

    return { ...question, options };
  });
}
