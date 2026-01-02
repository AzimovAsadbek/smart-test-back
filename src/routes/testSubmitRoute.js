import express from "express";
import { submitTest } from "../controllers/testSubmitController.js";
import { authMiddleware } from "../middlewares/authMiddleware.js";

const router = express.Router();
/**
 * @swagger
 * /subjects/{subjectId}/tests/{id}/submit:
 *   post:
 *     summary: Testni topshirish (natija DB ga yoziladi)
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
 *             type: object
 *             required:
 *               - answers
 *             properties:
 *               answers:
 *                 type: array
 *                 items:
 *                   type: object
 *                   required:
 *                     - qid
 *                     - answer
 *                   properties:
 *                     qid:
 *                       type: integer
 *                       example: 5
 *                     answer:
 *                       type: integer
 *                       example: 2
 *     responses:
 *       200:
 *         description: Test muvaffaqiyatli topshirildi
 *       400:
 *         description: Noto‘g‘ri ma’lumot
 *       401:
 *         description: Token yo‘q yoki noto‘g‘ri
 *       404:
 *         description: Test topilmadi
 */

router.post(
  "/subjects/:subjectId/tests/:id/submit",
  authMiddleware,
  submitTest
);

export default router;
