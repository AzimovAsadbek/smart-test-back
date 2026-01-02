import pool from "../config/db.js";

export const startTest = async (req, res) => {
  try {
    const { subjectId, id } = req.params;

    const result = await pool.query(
      `SELECT
        id,
        title,
        description,
        duration,
        questions,
        difficulty,
        attempts,
        avg_score AS "avgScore",
        question_limit
      FROM tests
      WHERE id = $1 AND subject_id = $2`,
      [id, subjectId]
    );

    if (!result.rows.length) {
      return res.status(404).json({ message: "Test topilmadi" });
    }

    const test = result.rows[0];

    if (!Array.isArray(test.questions)) {
      return res.status(500).json({ message: "Questions struktura xato" });
    }

    const baseTotal = test.questions.length; // 300
    const limit = test.question_limit; // m

    // 🔥 HAR DOIM RANDOM
    const randomQuestions = [...test.questions]
      .map((q, index) => ({
        qid: index,
        ...q,
        sort: Math.random(),
      }))
      .sort((a, b) => a.sort - b.sort)
      .slice(0, limit)
      .map(({ sort, ...rest }) => rest);

    res.json({
      id: test.id,
      title: test.title,
      description: test.description,
      duration: test.duration,

      questions: randomQuestions, // 👈 faqat m ta
      totalQuestions: randomQuestions.length,

      baseQuestionsCount: baseTotal, // 👈 300 (info uchun)
      difficulty: test.difficulty,
      attempts: test.attempts,
      avgScore: test.avgScore,
    });
  } catch (err) {
    console.error("START TEST ERROR:", err);
    res.status(500).json({ message: "Testni boshlashda xato" });
  }
};
