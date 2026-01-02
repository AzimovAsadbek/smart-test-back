import express from "express";
import { startTest } from "../controllers/testStartController.js";
import { authMiddleware } from "../middlewares/authMiddleware.js";

const router = express.Router();

/**
 * @swagger
 * /subjects/{subjectId}/tests/{id}/start:
 *   post:
 *     summary: Testni boshlash (bazadagi savollardan random tanlash)
 *     description: |
 *       Testni boshlaydi va savollarni random tartibda qaytaradi.
 *
 *       Ishlash qoidalari:
 *       - Test bazasida savollar soni katta bo‘lishi mumkin (masalan 300 ta)
 *       - Test sozlamasida `question_limit` belgilanadi (masalan 20 ta)
 *       - Har start bo‘lganda bazadagi savollardan RANDOM `question_limit` ta savol olinadi
 *       - Frontend hech qachon savollar sonini (`count`) yubormaydi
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
 *         description: Test ID
 *     responses:
 *       200:
 *         description: Test muvaffaqiyatli boshlandi
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 id:
 *                   type: integer
 *                   example: 12
 *                 title:
 *                   type: string
 *                   example: "Matematika Final Test"
 *                 description:
 *                   type: string
 *                   example: "Algebra + Geometriya"
 *                 duration:
 *                   type: integer
 *                   description: Test davomiyligi (daqiqada)
 *                   example: 60
 *                 questions:
 *                   type: array
 *                   description: Random tanlangan savollar (question_limit bo‘yicha)
 *                   items:
 *                     type: object
 *                     properties:
 *                       qid:
 *                         type: integer
 *                         description: Savolning test ichidagi barqaror IDsi
 *                         example: 25
 *                       question:
 *                         type: string
 *                         example: "5 * 5 / 2 nechiga teng?"
 *                       variants:
 *                         type: object
 *                         example:
 *                           "0": "1"
 *                           "1": "13.5"
 *                           "2": "12.5"
 *                           "3": "25"
 *                       correctAnswer:
 *                         type: integer
 *                         example: 2
 *                 totalQuestions:
 *                   type: integer
 *                   description: Ushbu testda ishlatilayotgan savollar soni (question_limit)
 *                   example: 20
 *                 baseQuestionsCount:
 *                   type: integer
 *                   description: Test bazasida mavjud bo‘lgan umumiy savollar soni
 *                   example: 300
 *                 difficulty:
 *                   type: string
 *                   enum: [Easy, Medium, Hard]
 *                   example: "Medium"
 *                 attempts:
 *                   type: integer
 *                   example: 156
 *                 avgScore:
 *                   type: integer
 *                   example: 78
 *       401:
 *         description: Avtorizatsiya talab qilinadi
 *       404:
 *         description: Test topilmadi
 *       500:
 *         description: Server xatosi
 */

router.post("/subjects/:subjectId/tests/:id/start", authMiddleware, startTest);

export default router;
