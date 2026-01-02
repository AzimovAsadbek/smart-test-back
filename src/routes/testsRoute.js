import express from "express";
import {
  createTest,
  getTestsBySubject,
  updateTest,
  deleteTest,
} from "../controllers/testsController.js";

import { authMiddleware } from "../middlewares/authMiddleware.js";
import { adminMiddleware } from "../middlewares/adminMiddleware.js";

const router = express.Router();

/**
 * @swagger
 * /tests/{subjectId}:
 *   get:
 *     summary: Fan bo‘yicha testlar ro‘yxati (statistika bilan)
 *     description: |
 *       Berilgan fan ichidagi barcha testlarni qaytaradi.
 *
 *       Ushbu endpoint:
 *       - Test kartochkalari (list / grid view) uchun mo‘ljallangan
 *       - Savollarni qaytarmaydi
 *       - Global va foydalanuvchiga bog‘liq statistikani beradi
 *
 *       Global statistika:
 *       - attempts → test nechta marta topshirilgan
 *       - avgScore → barcha foydalanuvchilar bo‘yicha o‘rtacha ball (%)
 *
 *       Foydalanuvchi statistikasi:
 *       - lastScore → foydalanuvchining oxirgi natijasi
 *       - bestScore → foydalanuvchining eng yaxshi natijasi
 *       - hasAttempted → foydalanuvchi testni topshirganmi
 *
 *     tags: [Tests]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: subjectId
 *         required: true
 *         schema:
 *           type: integer
 *         description: Fan ID
 *     responses:
 *       200:
 *         description: Fan va testlar statistikasi
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 subjectId:
 *                   type: integer
 *                   example: 3
 *                 subjectName:
 *                   type: string
 *                   example: "Matematika"
 *                 tests:
 *                   type: array
 *                   items:
 *                     type: object
 *                     properties:
 *                       id:
 *                         type: integer
 *                         example: 12
 *                       title:
 *                         type: string
 *                         example: "Matematika Final Test"
 *                       description:
 *                         type: string
 *                         example: "Algebra + Geometriya"
 *                       duration:
 *                         type: integer
 *                         description: Test davomiyligi (daqiqada)
 *                         example: 60
 *                       totalQuestions:
 *                         type: integer
 *                         description: Test o‘tkazilganda ishlatiladigan savollar soni
 *                         example: 20
 *                       baseQuestionsCount:
 *                         type: integer
 *                         description: Test bazasida mavjud bo‘lgan savollar soni
 *                         example: 300
 *                       difficulty:
 *                         type: string
 *                         enum: [easy, medium, hard]
 *                         example: "medium"
 *                       attempts:
 *                         type: integer
 *                         description: Test nechta marta topshirilgan
 *                         example: 8
 *                       avgScore:
 *                         type: integer
 *                         description: Testning o‘rtacha balli (%)
 *                         example: 67
 *                       lastScore:
 *                         type: integer
 *                         nullable: true
 *                         description: Foydalanuvchining oxirgi natijasi (%)
 *                         example: 60
 *                       bestScore:
 *                         type: integer
 *                         nullable: true
 *                         description: Foydalanuvchining eng yaxshi natijasi (%)
 *                         example: 85
 *                       hasAttempted:
 *                         type: boolean
 *                         description: Foydalanuvchi testni topshirganmi
 *                         example: true
 *       401:
 *         description: Avtorizatsiya talab qilinadi
 *       404:
 *         description: Fan topilmadi
 *       500:
 *         description: Server xatosi
 */

router.get("/:subjectId", authMiddleware, getTestsBySubject);

/**
 * =========================
 * POST — Test yaratish (ADMIN)
 * =========================
 */
/**
 * @swagger
 * /tests/{subjectId}:
 *   post:
 *     summary: Yangi test bazasi yaratish (ADMIN)
 *     description: |
 *       Fan ichiga yangi test yaratadi.
 *
 *       Ishlash qoidalari:
 *       - `questions` maydonida test bazasiga barcha savollar yuklanadi (masalan 300 ta)
 *       - `questionLimit` test o‘tkazilganda ishlatiladigan savollar sonini belgilaydi (masalan 20 ta)
 *       - Test boshlanganda backend avtomatik ravishda savollarni random tanlaydi
 *     tags: [Tests]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: subjectId
 *         required: true
 *         schema:
 *           type: integer
 *         description: Fan ID
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - title
 *               - duration
 *               - difficulty
 *               - questionLimit
 *               - questions
 *             properties:
 *               title:
 *                 type: string
 *                 example: "Matematika Final Test"
 *               description:
 *                 type: string
 *                 example: "Algebra + Geometriya"
 *               duration:
 *                 type: integer
 *                 description: Test davomiyligi (daqiqada)
 *                 example: 60
 *               difficulty:
 *                 type: string
 *                 enum: [Easy, Medium, Hard]
 *                 example: "Medium"
 *               questionLimit:
 *                 type: integer
 *                 description: |
 *                   Test o‘tkazilganda ishlatiladigan savollar soni.
 *                   Bu qiymat `questions.length` dan katta bo‘la olmaydi.
 *                 example: 20
 *               questions:
 *                 type: array
 *                 description: Test bazasiga yuklanadigan barcha savollar
 *                 items:
 *                   type: object
 *                   required:
 *                     - question
 *                     - variants
 *                     - correctAnswer
 *                   properties:
 *                     question:
 *                       type: string
 *                       example: "5 * 5 / 2 nechiga teng?"
 *                     variants:
 *                       type: object
 *                       description: 4 ta javob varianti
 *                       example:
 *                         "0": "1"
 *                         "1": "13.5"
 *                         "2": "12.5"
 *                         "3": "25"
 *                     correctAnswer:
 *                       type: integer
 *                       minimum: 0
 *                       maximum: 3
 *                       example: 2
 *     responses:
 *       201:
 *         description: Test muvaffaqiyatli yaratildi
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 message:
 *                   type: string
 *                   example: "Test yaratildi"
 *                 data:
 *                   type: object
 *                   properties:
 *                     id:
 *                       type: integer
 *                       example: 12
 *                     title:
 *                       type: string
 *                       example: "Matematika Final Test"
 *                     description:
 *                       type: string
 *                       example: "Algebra + Geometriya"
 *                     duration:
 *                       type: integer
 *                       example: 60
 *                     difficulty:
 *                       type: string
 *                       example: "Medium"
 *                     questionLimit:
 *                       type: integer
 *                       example: 20
 *                     baseQuestionsCount:
 *                       type: integer
 *                       description: Test bazasidagi umumiy savollar soni
 *                       example: 300
 *                     attempts:
 *                       type: integer
 *                       example: 0
 *                     avgScore:
 *                       type: integer
 *                       example: 0
 *       400:
 *         description: Noto‘g‘ri ma’lumot yuborildi
 *       401:
 *         description: Avtorizatsiya talab qilinadi
 *       403:
 *         description: Admin huquqi yo‘q
 *       404:
 *         description: Fan topilmadi
 *       500:
 *         description: Server xatosi
 */

router.post("/:subjectId", authMiddleware, adminMiddleware, createTest);

/**
 * =========================
 * PUT — Testni yangilash (ADMIN)
 * =========================
 */

/**
 * @swagger
 * /tests/{subjectId}/{id}:
 *   put:
 *     summary: Testni yangilash (ADMIN)
 *     tags: [Tests]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: subjectId
 *         required: true
 *         schema:
 *           type: integer
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             required: [title, duration, difficulty, questions]
 *             properties:
 *               title:
 *                 type: string
 *               description:
 *                 type: string
 *               duration:
 *                 type: integer
 *               difficulty:
 *                 type: string
 *                 enum: [Easy, Medium, Hard]
 *               questions:
 *                 type: array
 *                 items:
 *                   type: object
 *                   properties:
 *                     question:
 *                       type: string
 *                     variants:
 *                       type: object
 *                     correctAnswer:
 *                       type: integer
 */
router.put("/:subjectId/:id", authMiddleware, adminMiddleware, updateTest);

/**
 * =========================
 * DELETE — Testni o‘chirish (ADMIN)
 * =========================
 */

/**
 * @swagger
 * /tests/{subjectId}/{id}:
 *   delete:
 *     summary: Testni o‘chirish (ADMIN)
 *     tags: [Tests]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: subjectId
 *         required: true
 *         schema:
 *           type: integer
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 */
router.delete("/:subjectId/:id", authMiddleware, adminMiddleware, deleteTest);

export default router;
