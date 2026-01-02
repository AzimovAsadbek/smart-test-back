import pool from "../config/db.js";

/**
 * GET /profile
 * Login bo‘lgan user profili
 */
export const getProfile = async (req, res) => {
  try {
    const userId = req.user.id;

    /* ================= USER INFO ================= */
    const userResult = await pool.query(
      `SELECT id, name, email, is_admin
       FROM users
       WHERE id = $1`,
      [userId]
    );

    if (userResult.rows.length === 0) {
      return res.status(404).json({ message: "User topilmadi" });
    }

    const user = userResult.rows[0];

    /* ================= STATS ================= */
    const statsResult = await pool.query(
      `
      SELECT
        COUNT(*)::int AS tests_taken,
        COALESCE(AVG(score_percent), 0)::int AS avg_score,
        COALESCE(MAX(score_percent), 0)::int AS best_score
      FROM test_attempts
      WHERE user_id = $1
      `,
      [userId]
    );

    const stats = statsResult.rows[0];

    /* ================= PERFORMANCE ================= */
    const performanceResult = await pool.query(
      `
      SELECT
        s.name AS subject,
        AVG(ta.score_percent)::int AS "avgScore"
      FROM test_attempts ta
      JOIN subjects s ON s.id = ta.subject_id
      WHERE ta.user_id = $1
      GROUP BY s.name
      ORDER BY s.name
      `,
      [userId]
    );

    /* ================= ACHIEVEMENTS ================= */
    const achievements = [
      {
        id: 1,
        name: "First Test",
        unlocked: stats.tests_taken >= 1,
      },
      {
        id: 2,
        name: "Perfect Score",
        unlocked: stats.best_score === 100,
      },
      {
        id: 3,
        name: "Quick Learner",
        unlocked: stats.tests_taken >= 5,
      },
      {
        id: 4,
        name: "Subject Master",
        unlocked: stats.avg_score >= 85,
      },
    ];

    /* ================= RESPONSE ================= */
    res.json({
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        isAdmin: user.is_admin,
      },
      stats: {
        testsTaken: stats.tests_taken,
        averageScore: stats.avg_score,
        streak: 0, // 🔜 keyin
        rank: 0, // 🔜 keyin
      },
      performance: performanceResult.rows,
      achievements,
    });
  } catch (err) {
    console.error("PROFILE ERROR:", err);
    res.status(500).json({
      message: "Profilni olishda xato",
    });
  }
};
