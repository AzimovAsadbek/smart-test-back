import pool from "../config/db.js";

/**
 * USER — Testni topshirish
 * POST /subjects/{subjectId}/tests/{id}/submit
 */
export const submitTest = async (req, res) => {
  try {
    const { subjectId, id } = req.params;
    const { answers } = req.body;
    const userId = req.user.id;

    if (!Array.isArray(answers)) {
      return res.status(400).json({
        message: "answers array bo‘lishi shart",
      });
    }

    const testResult = await pool.query(
      `SELECT questions, question_limit
       FROM tests
       WHERE id = $1 AND subject_id = $2`,
      [id, subjectId]
    );

    if (!testResult.rows.length) {
      return res.status(404).json({ message: "Test topilmadi" });
    }

    const { questions, question_limit } = testResult.rows[0];

    let correct = 0;
    let wrong = 0;

    if (answers.some((a) => a.qid < 0 || a.qid >= questions.length)) {
      return res.status(400).json({ message: "Noto‘g‘ri savol indeksi" });
    }

    const answerMap = new Map();
    for (const a of answers) {
      if (
        typeof a.qid === "number" &&
        typeof a.answer === "number" &&
        a.answer >= 0 &&
        a.answer <= 3
      ) {
        answerMap.set(a.qid, a.answer);
      }
    }

    const usedQids = Array.from(answerMap.keys()).slice(0, question_limit);

    const details = usedQids.map((qid) => {
      const original = questions[qid];
      if (!original) {
        wrong++;
        return { qid, status: "invalid" };
      }

      const isCorrect = original.correctAnswer === answerMap.get(qid);
      if (isCorrect) correct++;
      else wrong++;

      return { qid, correct: isCorrect };
    });

    const total = question_limit;
    const unanswered = total - (correct + wrong);
    wrong += unanswered;

    const score = Math.round((correct / total) * 100);

    // 🔥 FAQAT SHU YERDA SAQLANADI
    await pool.query(
      `INSERT INTO test_attempts
       (user_id, subject_id, test_id, total_questions,
        correct_answers, wrong_answers, score_percent, answers)
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8)`,
      [
        userId,
        subjectId,
        id,
        total,
        correct,
        wrong,
        score,
        JSON.stringify(answers),
      ]
    );

    // umumiy statistika
    await pool.query(
      `
      UPDATE tests
      SET
        attempts = attempts + 1,
        avg_score = (
          SELECT COALESCE(AVG(score_percent), 0)::INT
          FROM test_attempts
          WHERE test_id = $1
        )
      WHERE id = $1
      `,
      [id]
    );

    res.json({
      completed: true,
    });
  } catch (err) {
    console.error("SUBMIT TEST ERROR:", err);
    res.status(500).json({
      message: "Testni yuborishda xato",
    });
  }
};
