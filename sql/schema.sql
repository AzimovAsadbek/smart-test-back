-- =========================
-- USERS
-- =========================
CREATE TABLE users (
  id SERIAL PRIMARY KEY,
  name TEXT NOT NULL,
  email TEXT UNIQUE NOT NULL,
  password TEXT NOT NULL,
  is_admin BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMP DEFAULT NOW()
);

-- =========================
-- SUBJECTS
-- =========================
CREATE TABLE subjects (
  id SERIAL PRIMARY KEY,
  name TEXT NOT NULL,
  created_at TIMESTAMP DEFAULT NOW()
);

-- =========================
-- DIFFICULTY ENUM
-- =========================
CREATE TYPE difficulty_enum AS ENUM ('easy', 'medium', 'hard');

-- =========================
-- TESTS (TEST BASE)
-- =========================
CREATE TABLE tests (
  id SERIAL PRIMARY KEY,
  subject_id INT REFERENCES subjects(id) ON DELETE CASCADE,

  title TEXT NOT NULL,
  description TEXT,
  duration INT NOT NULL, -- minutes

  difficulty difficulty_enum NOT NULL,

  questions JSONB NOT NULL, -- 300+ savollar shu yerda
  question_limit INT NOT NULL, -- testda ishlatiladigan savollar soni (m)

  attempts INT DEFAULT 0, -- jami urinishlar
  avg_score INT DEFAULT 0, -- o‘rtacha ball (%)

  created_at TIMESTAMP DEFAULT NOW(),

  UNIQUE(subject_id, title),
  CHECK (question_limit > 0)
);

-- =========================
-- TEST ATTEMPTS (STATISTICS)
-- =========================
CREATE TABLE test_attempts (
  id SERIAL PRIMARY KEY,
  user_id INT REFERENCES users(id) ON DELETE CASCADE,
  subject_id INT REFERENCES subjects(id) ON DELETE CASCADE,
  test_id INT REFERENCES tests(id) ON DELETE CASCADE,

  total_questions INT NOT NULL,
  correct_answers INT NOT NULL,
  wrong_answers INT NOT NULL,
  score_percent INT NOT NULL,

  answers JSONB NOT NULL,   -- 👈 BU YO‘Q EDI
  created_at TIMESTAMP DEFAULT NOW()
);

-- =========================
-- EXAM SESSIONS (OPTIONAL)
-- =========================
CREATE TABLE exam_sessions (
  id SERIAL PRIMARY KEY,

  user_id INT REFERENCES users(id) ON DELETE CASCADE,
  subject_id INT REFERENCES subjects(id) ON DELETE CASCADE,
  test_id INT REFERENCES tests(id) ON DELETE CASCADE,

  started_at TIMESTAMP DEFAULT NOW(),
  ended_at TIMESTAMP,

  total_questions INT,
  correct_answers INT DEFAULT 0,

  warnings_count INT DEFAULT 0
);
