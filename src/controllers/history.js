// src/controllers/history.js
import pool from "../config/db.js";

export const getTestHistory = async (req, res) => {
  try {
    // req.user mavjudligini tekshirish (qo'shimcha himoya)
    if (!req.user || !req.user.id) {
      return res
        .status(401)
        .json({ message: "Autentifikatsiya talab qilinadi" });
    }

    const userId = req.user.id;

    const { rows } = await pool.query(
      `
      SELECT
        ta.id,
        ta.created_at,
        ta.score_percent,
        ta.correct_answers,
        ta.wrong_answers,
        ta.total_questions,

        t.title AS test_title,
        t.duration,

        s.name AS subject_name

      FROM test_attempts ta
      JOIN tests t ON t.id = ta.test_id
      JOIN subjects s ON s.id = ta.subject_id

      WHERE ta.user_id = $1
      ORDER BY ta.created_at DESC
      LIMIT 50
      `,
      [userId]
    );

    if (rows.length === 0) {
      return res.json([]);
    }

    const formattedHistory = rows.map((row) => ({
      id: row.id,
      test: row.test_title,
      subject: row.subject_name,
      date: row.created_at,
      score: row.correct_answers,
      total: row.total_questions,
      percentage: row.score_percent,
      duration: row.duration,
    }));

    res.json(formattedHistory);
  } catch (err) {
    console.error("GET HISTORY ERROR:", err);
    res.status(500).json({
      message: "Tarixni yuklashda xato",
    });
  }
};

export default getTestHistory;
