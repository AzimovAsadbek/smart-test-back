import pool from "../config/db.js";

export const checkAnswer = async (req, res) => {
  try {
    const { subjectId, id } = req.params;
    const { qid, answer } = req.body;

    // 1. Validation
    if (
      typeof qid !== "number" ||
      typeof answer !== "number" ||
      answer < 0 ||
      answer > 3
    ) {
      return res.status(400).json({
        message: "qid va answer noto‘g‘ri formatda",
      });
    }

    // 2. Test mavjudmi?
    const result = await pool.query(
      `SELECT questions
       FROM tests
       WHERE id = $1 AND subject_id = $2`,
      [id, subjectId]
    );

    if (!result.rows.length) {
      return res.status(404).json({
        message: "Test topilmadi",
      });
    }

    const allQuestions = result.rows[0].questions;

    if (!Array.isArray(allQuestions)) {
      return res.status(500).json({
        message: "Questions struktura xato",
      });
    }

    const question = allQuestions[qid];

    if (!question) {
      return res.status(400).json({
        message: "Savol topilmadi",
      });
    }

    const isCorrect = question.correctAnswer === answer;

    res.json({
      correct: isCorrect,
      correctAnswer: question.correctAnswer,
    });
  } catch (err) {
    console.error("CHECK ANSWER ERROR:", err);
    res.status(500).json({
      message: "Javobni tekshirishda xato",
    });
  }
};
