import pool from "../config/db.js";

/**
 * GET /subjects
 * Login bo‘lgan user barcha fanlarni ko‘radi
 */
export const getSubjects = async (req, res) => {
  try {
    const userId = req.user.id;

    const { rows } = await pool.query(
      `
      SELECT
        s.id,
        s.name,
        s.description,

        -- nechta test bor
        COUNT(DISTINCT t.id)::int AS "testCount",

        -- USER uchun nechta test ishlangan
        COUNT(DISTINCT ta.id)::int AS "attempts",

        -- USER uchun o‘rtacha ball
        COALESCE(AVG(ta.score_percent), 0)::int AS "avgScore"

      FROM subjects s
      LEFT JOIN tests t ON t.subject_id = s.id
      LEFT JOIN test_attempts ta
        ON ta.test_id = t.id
       AND ta.user_id = $1

      GROUP BY s.id
      ORDER BY s.name
      `,
      [userId]
    );

    res.json(rows);
  } catch (err) {
    console.error("GET SUBJECTS ERROR:", err);
    res.status(500).json({
      message: "Fanlarni olishda xato",
    });
  }
};

/**
 * POST /subjects
 * Admin fan qo‘shadi
 */
export const createSubject = async (req, res) => {
  try {
    const { name, description } = req.body;

    if (!name || name.trim().length < 2) {
      return res.status(400).json({
        message: "Fan nomi kamida 2 ta belgidan iborat bo‘lishi kerak",
      });
    }

    const exists = await pool.query(
      "SELECT id FROM subjects WHERE LOWER(name) = LOWER($1)",
      [name.trim()]
    );

    if (exists.rows.length > 0) {
      return res.status(400).json({
        message: "Bu fan allaqachon mavjud",
      });
    }

    const result = await pool.query(
      `
      INSERT INTO subjects (name, description)
      VALUES ($1, $2)
      RETURNING id, name, description
      `,
      [name.trim(), description || null]
    );

    res.status(201).json(result.rows[0]);
  } catch (err) {
    console.error("CREATE SUBJECT ERROR:", err);
    res.status(500).json({
      message: "Fan qo‘shishda xato",
    });
  }
};

// src/controllers/subject.controller.js
export const updateSubject = async (req, res) => {
  try {
    const { id } = req.params;
    const { name, description } = req.body;

    if (!name || name.trim().length < 2) {
      return res.status(400).json({
        message: "Fan nomi kamida 2 ta belgidan iborat bo‘lishi kerak",
      });
    }

    const exists = await pool.query("SELECT id FROM subjects WHERE id = $1", [
      id,
    ]);

    if (exists.rows.length === 0) {
      return res.status(404).json({
        message: "Fan topilmadi",
      });
    }

    const updated = await pool.query(
      `
      UPDATE subjects
      SET name = $1,
          description = $2
      WHERE id = $3
      RETURNING id, name, description
      `,
      [name.trim(), description || null, id]
    );

    res.json({
      message: "Fan yangilandi",
      data: updated.rows[0],
    });
  } catch (err) {
    console.error("UPDATE SUBJECT ERROR:", err);
    res.status(500).json({
      message: "Fan yangilashda xato",
    });
  }
};

// Delete subjects

export const deleteSubject = async (req, res) => {
  try {
    const { id } = req.params;

    const result = await pool.query(
      "DELETE FROM subjects WHERE id = $1 RETURNING id",
      [id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({
        message: "Fan topilmadi",
      });
    }

    res.json({
      message: "Fan o‘chirildi",
    });
  } catch (err) {
    console.error("DELETE SUBJECT ERROR:", err);
    res.status(500).json({
      message: "Fan o‘chirishda xato",
    });
  }
};
