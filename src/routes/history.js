// routes/history.routes.js
import { Router } from "express";
import { authMiddleware } from "../middlewares/authMiddleware.js";
import { getTestHistory } from "../controllers/history.js";

const router = Router();

/**
 * @swagger
 * tags:
 *   name: History
 *   description: Foydalanuvchi test tarixi bilan ishlash
 */

/**
 * @swagger
 * components:
 *   securitySchemes:
 *     bearerAuth:
 *       type: http
 *       scheme: bearer
 *       bearerFormat: JWT
 */

/**
 * @swagger
 * /history:
 *   get:
 *     summary: Foydalanuvchi test tarixini olish
 *     description: |
 *       Autentifikatsiya qilingan foydalanuvchi o'zining barcha test urinishlari (tarixini) oladi.
 *       Natijalar sana bo'yicha kamayib borish tartibida (eng yangi birinchi) qaytariladi.
 *       Maksimal oxirgi 50 ta urinish qaytariladi.
 *     tags:
 *       - History
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Test tarixi muvaffaqiyatli qaytarildi
 *         content:
 *           application/json:
 *             schema:
 *               type: array
 *               items:
 *                 type: object
 *                 required:
 *                   - id
 *                   - test
 *                   - subject
 *                   - date
 *                   - score
 *                   - total
 *                   - percentage
 *                   - duration
 *                 properties:
 *                   id:
 *                     type: integer
 *                     description: Test urinishining unikal ID si
 *                     example: 123
 *                   test:
 *                     type: string
 *                     description: Test nomi (title)
 *                     example: "Algebra Asoslari"
 *                   subject:
 *                     type: string
 *                     description: Fan nomi
 *                     example: "Matematika"
 *                   date:
 *                     type: string
 *                     format: date-time
 *                     description: Test topshirilgan sana va vaqt (ISO format)
 *                     example: "2026-01-01T10:30:00.000Z"
 *                   score:
 *                     type: integer
 *                     description: To'g'ri javoblar soni
 *                     example: 17
 *                   total:
 *                     type: integer
 *                     description: Umumiy savollar soni
 *                     example: 20
 *                   percentage:
 *                     type: integer
 *                     description: Foizda natija (0-100)
 *                     example: 85
 *                   duration:
 *                     type: integer
 *                     description: Test uchun berilgan vaqt (daqiqada)
 *                     example: 30
 *             example:
 *               - id: 123
 *                 test: "Algebra Asoslari"
 *                 subject: "Matematika"
 *                 date: "2026-01-01T10:30:00.000Z"
 *                 score: 17
 *                 total: 20
 *                 percentage: 85
 *                 duration: 30
 *               - id: 122
 *                 test: "Fizika Test 1"
 *                 subject: "Fizika"
 *                 date: "2025-12-31T14:20:00.000Z"
 *                 score: 14
 *                 total: 18
 *                 percentage: 78
 *                 duration: 40
 *       401:
 *         description: Autentifikatsiya talab qilinadi (token yo'q yoki noto'g'ri)
 *       500:
 *         description: Server ichki xatosi
 */

router.get("/", authMiddleware, getTestHistory);

export default router;
