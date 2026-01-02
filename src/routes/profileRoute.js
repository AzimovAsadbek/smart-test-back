import express from "express";
import { getProfile } from "../controllers/profileController.js";
import { authMiddleware } from "../middlewares/authMiddleware.js";

const router = express.Router();

/**
 * @swagger
 * tags:
 *   name: Profile
 *   description: FOydalanuvchi profili bilan ishlash
 */

/**
 * @swagger
 * /profile:
 *   get:
 *     summary: Foydalanuvchi profili ma'lumotlarini olish
 *     description: Login bo‘lgan foydalanuvchi o‘z profil ma'lumotlarini oladi
 *     tags: [Profile]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Foydalanuvchi profili ma'lumotlari
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 id:
 *                   type: integer
 *                   example: 1
 *                 name:
 *                   type: string
 *                   example: Asadbek
 *                 email:
 *                   type: string
 *                   example:
 *                 phone:
 *                   type: string
 *                   example: +998901234567
 *                 statistics:
 *                   type: object
 *                   properties:
 *                     testsCount:
 *                       type: integer
 *                       example: 15
 *                     averageScore:
 *                       type: number
 *                       example: 85.5
 *                     streak:
 *                       type: integer
 *                       example: 7
 *                     rank:
 *                       type: integer
 *                       example: 42
 *                 performance:
 *                   type: array
 *                   items:
 *                     type: object
 *                     properties:
 *                       subject:
 *                         type: string
 *                         example: Matematika
 *                       averageScore:
 *                         type: number
 *                         example: 90.0
 *                       testsTaken:
 *                         type: integer
 *                         example: 5
 *                 achievements:
 *                   type: array
 *                   items:
 *                     type: object
 *                     properties:
 *                       title:
 *                         type: string
 *                         example: "10 ta testni muvaffaqiyatli topshirish"
 *                       dateEarned:
 *                         type: string
 *                         format: date
 *                         example: "2023-10-01"
 *       401:
 *         description: Token yo‘q yoki noto‘g‘ri
 */

router.get("/profile", authMiddleware, getProfile);

export default router;
