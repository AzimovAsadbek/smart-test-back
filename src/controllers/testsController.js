import pool from "../config/db.js";

/**
 * =====================================
 * ADMIN — Test yaratish
 * POST /tests/:subjectId
 * =====================================
 */
export const createTest = async (req, res) => {
  try {
    const { subjectId } = req.params;
    const {
      title,
      description,
      duration,
      questions,
      difficulty,
      questionLimit,
    } = req.body;

    // 🔒 Validation
    if (
      !title ||
      typeof title !== "string" ||
      title.trim().length < 3 ||
      typeof duration !== "number" ||
      duration <= 0 ||
      !Array.isArray(questions) ||
      questions.length === 0 ||
      typeof questionLimit !== "number" ||
      questionLimit <= 0
    ) {
      return res.status(400).json({
        message:
          "title, duration, questions, questionLimit majburiy va to‘g‘ri bo‘lishi kerak",
      });
    }

    if (questionLimit > questions.length) {
      return res.status(400).json({
        message: "questionLimit savollar sonidan katta bo‘la olmaydi",
      });
    }

    const allowed = ["Easy", "Medium", "Hard"];
    if (!allowed.includes(difficulty)) {
      return res.status(400).json({
        message: "difficulty noto‘g‘ri",
      });
    }

    // Fan mavjudligini tekshirish
    const subject = await pool.query("SELECT id FROM subjects WHERE id = $1", [
      subjectId,
    ]);

    if (!subject.rows.length) {
      return res.status(404).json({
        message: "Fan topilmadi",
      });
    }

    const result = await pool.query(
      `
      INSERT INTO tests
        (subject_id, title, description, duration, questions, difficulty, question_limit)
      VALUES ($1,$2,$3,$4,$5,$6,$7)
      RETURNING
        id,
        title,
        description,
        duration,
        difficulty,
        question_limit,
        attempts,
        avg_score AS "avgScore"
      `,
      [
        subjectId,
        title.trim(),
        description || null,
        duration,
        JSON.stringify(questions),
        difficulty,
        questionLimit,
      ]
    );

    res.status(201).json({
      message: "Test yaratildi",
      data: {
        ...result.rows[0],
        baseQuestionsCount: questions.length,
        totalQuestions: result.rows[0].question_limit,
      },
    });
  } catch (err) {
    console.error("CREATE TEST ERROR:", err);
    res.status(500).json({ message: "Xatolik" });
  }
};

/**
 * =====================================
 * USER — Fan bo‘yicha testlar
 * GET /tests/:subjectId
 * =====================================
 */
export const getTestsBySubject = async (req, res) => {
  try {
    const { subjectId } = req.params;
    const userId = req.user.id;

    const { rows } = await pool.query(
      `
      SELECT
        t.id,
        t.title,
        t.description,
        t.duration,
        t.difficulty,
        t.question_limit,
        jsonb_array_length(t.questions) AS "baseQuestionsCount",

        -- USER STATISTIKA
        COUNT(ta.id)::int AS attempts,
        COALESCE(AVG(ta.score_percent), 0)::int AS "avgScore",

        -- USER LAST SCORE
        (
          SELECT ta2.score_percent
          FROM test_attempts ta2
          WHERE ta2.test_id = t.id AND ta2.user_id = $2
          ORDER BY ta2.created_at DESC
          LIMIT 1
        ) AS "lastScore",

        -- USER BEST SCORE
        (
          SELECT MAX(ta3.score_percent)
          FROM test_attempts ta3
          WHERE ta3.test_id = t.id AND ta3.user_id = $2
        ) AS "bestScore",

        s.id AS "subjectId",
        s.name AS "subjectName"

      FROM tests t
      JOIN subjects s ON s.id = t.subject_id
      LEFT JOIN test_attempts ta
        ON ta.test_id = t.id
       AND ta.user_id = $2
      WHERE t.subject_id = $1
      GROUP BY t.id, s.id
      ORDER BY t.created_at DESC
      `,
      [subjectId, userId]
    );

    if (!rows.length) {
      return res.json({
        subjectId: Number(subjectId),
        subjectName: "",
        tests: [],
      });
    }

    const { subjectName } = rows[0];

    const tests = rows.map((t) => ({
      id: t.id,
      title: t.title,
      description: t.description,
      duration: t.duration,

      totalQuestions: t.question_limit,
      baseQuestionsCount: t.baseQuestionsCount,

      difficulty: t.difficulty,

      attempts: t.attempts,
      avgScore: t.avgScore,

      lastScore: t.lastScore,
      bestScore: t.bestScore,
      hasAttempted: t.lastScore !== null,
    }));

    res.json({
      subjectId: Number(subjectId),
      subjectName,
      tests,
    });
  } catch (err) {
    console.error("GET TESTS ERROR:", err);
    res.status(500).json({ message: "Xatolik" });
  }
};

/**
 * =====================================
 * ADMIN — Test yangilash
 * PUT /tests/:subjectId/:id
 * =====================================
 */
export const updateTest = async (req, res) => {
  try {
    const { subjectId, id } = req.params;
    const {
      title,
      description,
      duration,
      questions,
      difficulty,
      questionLimit,
    } = req.body;

    if (
      !title ||
      typeof duration !== "number" ||
      !Array.isArray(questions) ||
      questions.length === 0 ||
      typeof questionLimit !== "number" ||
      questionLimit <= 0
    ) {
      return res.status(400).json({
        message: "Ma’lumotlar noto‘g‘ri",
      });
    }

    if (questionLimit > questions.length) {
      return res.status(400).json({
        message: "questionLimit savollar sonidan katta bo‘la olmaydi",
      });
    }

    const allowed = ["Easy", "Medium", "Hard"];
    if (!allowed.includes(difficulty)) {
      return res.status(400).json({
        message: "difficulty noto‘g‘ri",
      });
    }

    const exists = await pool.query(
      "SELECT id FROM tests WHERE id = $1 AND subject_id = $2",
      [id, subjectId]
    );

    if (!exists.rows.length) {
      return res.status(404).json({
        message: "Test topilmadi",
      });
    }

    const result = await pool.query(
      `
      UPDATE tests SET
        title = $1,
        description = $2,
        duration = $3,
        questions = $4,
        difficulty = $5,
        question_limit = $6
      WHERE id = $7 AND subject_id = $8
      RETURNING
        id,
        title,
        description,
        duration,
        difficulty,
        question_limit,
        attempts,
        avg_score AS "avgScore"
      `,
      [
        title.trim(),
        description || null,
        duration,
        JSON.stringify(questions),
        difficulty,
        questionLimit,
        id,
        subjectId,
      ]
    );

    res.json({
      message: "Test yangilandi",
      data: {
        ...result.rows[0],
        baseQuestionsCount: questions.length,
        totalQuestions: result.rows[0].question_limit,
      },
    });
  } catch (err) {
    console.error("UPDATE TEST ERROR:", err);
    res.status(500).json({ message: "Xatolik" });
  }
};

/**
 * =====================================
 * ADMIN — Test o‘chirish
 * DELETE /tests/:subjectId/:id
 * =====================================
 */
export const deleteTest = async (req, res) => {
  try {
    const { subjectId, id } = req.params;

    const result = await pool.query(
      "DELETE FROM tests WHERE id = $1 AND subject_id = $2 RETURNING id",
      [id, subjectId]
    );

    if (!result.rows.length) {
      return res.status(404).json({
        message: "Test topilmadi",
      });
    }

    res.json({
      message: "Test o‘chirildi",
    });
  } catch (err) {
    console.error("DELETE TEST ERROR:", err);
    res.status(500).json({ message: "Xatolik" });
  }
};
