import pool from "../config/db.js";

/**
 * USER — Test natijasini olish (oxirgi urinish)
 * GET /subjects/:subjectId/tests/:id/results
 */

export const getTestResult = async (req, res) => {
  try {
    const { subjectId, id } = req.params;
    const userId = req.user.id;

    const { rows } = await pool.query(
      `
      SELECT
        ta.total_questions,
        ta.correct_answers,
        ta.wrong_answers,
        ta.score_percent,
        ta.created_at,

        t.title,
        t.description,
        t.duration,
        t.difficulty
      FROM test_attempts ta
      JOIN tests t ON t.id = ta.test_id
      WHERE
        ta.user_id = $1
        AND ta.subject_id = $2
        AND ta.test_id = $3
      ORDER BY ta.created_at DESC
      LIMIT 1
      `,
      [userId, subjectId, id]
    );

    if (!rows.length) {
      return res.status(404).json({
        message: "Natija topilmadi",
      });
    }

    const r = rows[0];

    const getGrade = (p) => {
      if (p >= 90) return "A+";
      if (p >= 80) return "A";
      if (p >= 70) return "B";
      if (p >= 60) return "C";
      return "D";
    };

    res.json({
      title: r.title,
      description: r.description || "", // null bo‘lsa bo‘sh string
      duration: r.duration,
      difficulty: r.difficulty, // agar frontendda ko‘rsatmoqchi bo‘lsangiz

      total: r.total_questions,
      correct: r.correct_answers,
      wrong: r.wrong_answers,
      percentage: r.score_percent,
      grade: getGrade(r.score_percent),

      completed: true,
      completedAt: r.created_at,
    });
  } catch (err) {
    console.error("GET TEST RESULT ERROR:", err);
    res.status(500).json({
      message: "Natijani olishda xato",
    });
  }
};
