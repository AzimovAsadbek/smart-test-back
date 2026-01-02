import express from "express";
import { getTestResult } from "../controllers/testAttempts.js";
import { authMiddleware } from "../middlewares/authMiddleware.js";

const router = express.Router();

/**
 * @swagger
 * /subjects/{subjectId}/tests/{id}/results:
 *   get:
 *     summary: Test natijasini olish (oxirgi urinish)
 *     description: Login bo‘lgan user faqat o‘zining oxirgi test natijasini ko‘radi
 *     tags: [Test Results]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: subjectId
 *         required: true
 *         schema:
 *           type: integer
 *         example: 1
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *         example: 12
 *     responses:
 *       200:
 *         description: Test natijasi
 *       401:
 *         description: Token yo‘q yoki noto‘g‘ri
 *       404:
 *         description: Natija topilmadi
 */

router.get(
  "/subjects/:subjectId/tests/:id/results",
  authMiddleware,
  getTestResult
);

export default router;
