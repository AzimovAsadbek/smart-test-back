import express from "express";
import {
  createSubject,
  getSubjects,
  updateSubject,
  deleteSubject,
} from "../controllers/subjectController.js";
import { authMiddleware } from "../middlewares/authMiddleware.js";
import { adminMiddleware } from "../middlewares/adminMiddleware.js";

const router = express.Router();

/**
 * @swagger
 * tags:
 *   name: Subjects
 *   description: Fanlar (Subjects) bilan ishlash
 */
/**
 * @swagger
 * /subjects:
 *   get:
 *     summary: Fanlar ro‘yxati (user uchun statistikasi bilan)
 *     description: |
 *       Login bo‘lgan user barcha fanlarni ko‘radi.
 *       Har bir fan uchun:
 *       - nechta test bor (global)
 *       - user nechta marta test ishlagan
 *       - userning o‘rtacha bali
 *     tags:
 *       - Subjects
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Fanlar ro‘yxati
 *         content:
 *           application/json:
 *             schema:
 *               type: array
 *               items:
 *                 type: object
 *                 properties:
 *                   id:
 *                     type: integer
 *                     example: 1
 *                   name:
 *                     type: string
 *                     example: Matematika
 *                   description:
 *                     type: string
 *                     example: Algebra va geometriya
 *                   testCount:
 *                     type: integer
 *                     example: 5
 *                     description: Ushbu fandagi jami testlar soni
 *                   attempts:
 *                     type: integer
 *                     example: 3
 *                     description: User tomonidan ishlangan testlar soni
 *                   avgScore:
 *                     type: integer
 *                     example: 72
 *                     description: Userning o‘rtacha bali (%)
 *       401:
 *         description: Token yo‘q yoki yaroqsiz
 *       500:
 *         description: Fanlarni olishda xatolik
 */

router.get("/", authMiddleware, getSubjects);

/**
 * @swagger
 * /subjects:
 *   post:
 *     summary: Yangi fan yaratish (Admin)
 *     tags: [Subjects]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - name
 *               - description
 *             properties:
 *               name:
 *                 type: string
 *                 example: string
 *               description:
 *                 type: string
 *                 example: string
 *     responses:
 *       201:
 *         description: Fan muvaffaqiyatli yaratildi
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 id:
 *                   type: integer
 *                   example: 0
 *                 name:
 *                   type: string
 *                   example: string
 *                 description:
 *                   type: string
 *                   example: string
 *                 testCount:
 *                   type: integer
 *                   example: 0
 *       400:
 *         description: Noto‘g‘ri ma’lumot
 *       403:
 *         description: Admin huquqi yo‘q
 */

router.post("/", authMiddleware, adminMiddleware, createSubject);

/**
 * @swagger
 * /subjects/{id}:
 *   put:
 *     summary: Fan ma’lumotlarini yangilash (Admin)
 *     tags: [Subjects]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *           example: 4
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - name
 *               - description
 *             properties:
 *               name:
 *                 type: string
 *                 example: string
 *               description:
 *                 type: string
 *                 example: string
 *     responses:
 *       200:
 *         description: Fan yangilandi
 *       404:
 *         description: Fan topilmadi
 */

router.put("/:id", authMiddleware, adminMiddleware, updateSubject);

/**
 * @swagger
 * /subjects/{id}:
 *   delete:
 *     summary: Fanni o‘chirish (Admin)
 *     tags: [Subjects]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *           example:
 *     responses:
 *       200:
 *         description: Fan o‘chirildi
 *       404:
 *         description: Fan topilmadi
 */

router.delete("/:id", authMiddleware, adminMiddleware, deleteSubject);

export default router;
