import express from "express";
import { checkAnswer } from "../controllers/testCheck.js";
import { authMiddleware } from "../middlewares/authMiddleware.js";

const router = express.Router();

// TRAINING MODE — har savolni tekshirish

/**
 * @swagger
 * /subjects/{subjectId}/tests/{id}/check:
 *   post:
 *     summary: Training mode — bitta savolni tekshirish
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
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *         description: Test base ID
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - index
 *               - answer
 *             properties:
 *               index:
 *                 type: integer
 *                 example: 0
 *               answer:
 *                 type: integer
 *                 example: 2
 *     responses:
 *       200:
 *         description: Tekshiruv natijasi
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 correct:
 *                   type: boolean
 *                   example: false
 *                 correctAnswer:
 *                   type: integer
 *                   example: 3
 *       400:
 *         description: Noto‘g‘ri so‘rov
 *       401:
 *         description: Token yo‘q
 *       404:
 *         description: Test topilmadi
 */

router.post(
  "/subjects/:subjectId/tests/:id/check",
  authMiddleware,
  checkAnswer
);

export default router;
