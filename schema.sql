-- db/migrations/001_initial_schema.sql
-- Run with: psql "$DATABASE_URL" -v ON_ERROR_STOP=1 -f schema.sql

BEGIN;

CREATE COLLATION case_insensitive (
  provider = icu,
  locale = 'und-u-ks-level2',
  deterministic = false
);

CREATE TABLE topics (
  id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  name text COLLATE case_insensitive NOT NULL UNIQUE,
  is_active boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE questions (
  id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  topic_id bigint NOT NULL REFERENCES topics(id) ON DELETE RESTRICT,
  prompt text NOT NULL,
  explanation text,
  difficulty integer NOT NULL DEFAULT 1 CHECK (difficulty BETWEEN 1 AND 5),
  is_active boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now(),

  -- Supports composite FK from user_answers
  UNIQUE (topic_id, id)
);

-- Partial index: only active questions are scanned during adaptive selection
CREATE INDEX idx_questions_active_lookup
  ON questions (topic_id, difficulty)
  WHERE is_active = true;

CREATE TABLE options (
  id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  question_id bigint NOT NULL REFERENCES questions(id) ON DELETE RESTRICT,
  label text NOT NULL,
  is_correct boolean NOT NULL DEFAULT false,
  display_order integer NOT NULL DEFAULT 0,

  -- Supports composite FK from user_answers
  UNIQUE (question_id, id),
  -- Prevents duplicate option text on the same question
  UNIQUE (question_id, label)
);

-- Enforces at most one correct option per question
CREATE UNIQUE INDEX idx_options_one_correct_per_question
  ON options (question_id)
  WHERE is_correct = true;

CREATE TABLE users (
  id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  username text COLLATE case_insensitive NOT NULL UNIQUE,
  password_hash text,
  role text NOT NULL DEFAULT 'user',
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE user_sessions (
  sid varchar NOT NULL PRIMARY KEY,
  sess json NOT NULL,
  expire timestamptz NOT NULL
);

CREATE INDEX idx_user_sessions_expire
  ON user_sessions (expire);

CREATE TABLE user_topic_progress (
  user_id bigint NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  topic_id bigint NOT NULL REFERENCES topics(id) ON DELETE CASCADE,
  current_difficulty integer NOT NULL DEFAULT 1 CHECK (current_difficulty BETWEEN 1 AND 5),
  updated_at timestamptz NOT NULL DEFAULT now(),

  PRIMARY KEY (user_id, topic_id)
);

CREATE TABLE user_answers (
  id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  user_id bigint NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  topic_id bigint NOT NULL,
  question_id bigint NOT NULL,
  option_id bigint NOT NULL,
  answered_at timestamptz NOT NULL DEFAULT now(),

  -- Guarantees question belongs to topic AND option belongs to question
  FOREIGN KEY (topic_id, question_id)
    REFERENCES questions (topic_id, id) ON DELETE RESTRICT,
  FOREIGN KEY (question_id, option_id)
    REFERENCES options (question_id, id) ON DELETE RESTRICT
);

-- Indexes for user history, unseen-question checks, topic stats, and question analytics
CREATE INDEX idx_user_answers_user_history
  ON user_answers (user_id, answered_at DESC);

CREATE INDEX idx_user_answers_user_topic
  ON user_answers (user_id, topic_id)
  INCLUDE (option_id);

CREATE INDEX idx_user_answers_user_question
  ON user_answers (user_id, question_id);

CREATE INDEX idx_user_answers_question_option
  ON user_answers (question_id, option_id);

COMMIT;
