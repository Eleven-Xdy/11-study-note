// 答题页面需要的接口
import Router from '@koa/router';
const router = new Router();
import db from '../config/db.js';

/**
 * 1. 获取第一题
 *    - 创建答卷 responses 记录
 *    - 从 questions 表随机抽取 5 道题
 *    - 取第一道题及其所有选项返回
 */
router.get('/question/first', async (ctx) => {
    const surveyId = 1;
    const connection = await db.getConnection();

    try {
        await connection.beginTransaction();

        const [randRows] = await connection.query(
            'SELECT id FROM questions WHERE survey_id = ? ORDER BY RAND() LIMIT 5',
            [surveyId]
        );
        const questionIds = randRows.map(r => r.id);

        if (questionIds.length === 0) {
            await connection.rollback();
            ctx.status = 404;
            ctx.body = { message: '暂无题目' };
            return;
        }

        const [respResult] = await connection.query(
            'INSERT INTO responses (survey_id, question_ids) VALUES (?, ?)',
            [surveyId, JSON.stringify(questionIds)]
        );
        const responseId = respResult.insertId;

        const firstId = questionIds[0];
        const [qRows] = await connection.query(
            'SELECT id, title, type, score FROM questions WHERE id = ?',
            [firstId]
        );
        const question = qRows[0];

        const [oRows] = await connection.query(
            'SELECT id, label, content FROM options WHERE question_id = ? ORDER BY sort_order',
            [firstId]
        );

        await connection.commit();

        ctx.body = {
            response_id: responseId,
            question_ids: questionIds,
            current: question,
            options: oRows,
        };
    } catch (err) {
        await connection.rollback();
        console.error('获取第一题失败:', err);
        ctx.status = 500;
        ctx.body = { message: '获取题目失败' };
    } finally {
        connection.release();
    }
});

/**
 * 2. 下一题（提交当前题答案 + 获取下一题）
 */
router.post('/question/next', async (ctx) => {
    const { response_id, question_id, option_id } = ctx.request.body || {};

    if (!response_id || !question_id || !option_id) {
        ctx.status = 400;
        ctx.body = { message: '参数不完整' };
        return;
    }

    const connection = await db.getConnection();

    try {
        await connection.beginTransaction();

        const [optRows] = await connection.query(
            'SELECT is_correct FROM options WHERE id = ? AND question_id = ?',
            [option_id, question_id]
        );
        if (optRows.length === 0) {
            await connection.rollback();
            ctx.status = 400;
            ctx.body = { message: '选项不存在' };
            return;
        }
        const isCorrect = optRows[0].is_correct;

        await connection.query(
            'INSERT INTO response_answers (response_id, question_id, option_id, is_correct) VALUES (?, ?, ?, ?)',
            [response_id, question_id, option_id, isCorrect]
        );

        const [respRows] = await connection.query(
            'SELECT question_ids FROM responses WHERE id = ?',
            [response_id]
        );
        const allIds = respRows[0].question_ids;

        const [answeredRows] = await connection.query(
            'SELECT question_id FROM response_answers WHERE response_id = ?',
            [response_id]
        );
        const answeredIds = answeredRows.map(r => r.question_id);

        const nextId = allIds.find(id => !answeredIds.includes(id));

        if (!nextId) {
            await connection.commit();
            ctx.body = { done: true };
            return;
        }

        const [qRows] = await connection.query(
            'SELECT id, title, type, score FROM questions WHERE id = ?',
            [nextId]
        );

        const [oRows] = await connection.query(
            'SELECT id, label, content FROM options WHERE question_id = ? ORDER BY sort_order',
            [nextId]
        );

        await connection.commit();

        ctx.body = {
            done: false,
            current: qRows[0],
            options: oRows,
        };
    } catch (err) {
        await connection.rollback();
        console.error('下一题失败:', err);
        ctx.status = 500;
        ctx.body = { message: '获取下一题失败' };
    } finally {
        connection.release();
    }
});


 // 3. 提交所有答案，计算得分

router.post('/question/submit', async (ctx) => {
    const { response_id, question_id, option_id } = ctx.request.body || {};

    if (!response_id) {
        ctx.status = 400;
        ctx.body = { message: '缺少 response_id' };
        return;
    }

    const connection = await db.getConnection();

    try {
        await connection.beginTransaction();

        if (question_id && option_id) {
            const [optRows] = await connection.query(
                'SELECT is_correct FROM options WHERE id = ? AND question_id = ?',
                [option_id, question_id]
            );
            const isCorrect = optRows.length > 0 ? optRows[0].is_correct : 0;

            await connection.query(
                'INSERT INTO response_answers (response_id, question_id, option_id, is_correct) VALUES (?, ?, ?, ?)',
                [response_id, question_id, option_id, isCorrect]
            );
        }

        const [scoreRows] = await connection.query(
            `SELECT SUM(q.score) AS total_score
             FROM response_answers ra
             JOIN questions q ON ra.question_id = q.id
             WHERE ra.response_id = ? AND ra.is_correct = 1`,
            [response_id]
        );
        const totalScore = scoreRows[0].total_score || 0;

        await connection.query(
            'UPDATE responses SET total_score = ? WHERE id = ?',
            [totalScore, response_id]
        );

        const [statRows] = await connection.query(
            `SELECT
                COUNT(*) AS total,
                SUM(CASE WHEN is_correct = 1 THEN 1 ELSE 0 END) AS correct_count
             FROM response_answers WHERE response_id = ?`,
            [response_id]
        );

        await connection.commit();

        ctx.body = {
            total_score: totalScore,
            total_questions: statRows[0].total,
            correct_count: statRows[0].correct_count,
        };
    } catch (err) {
        await connection.rollback();
        console.error('提交得分失败:', err);
        ctx.status = 500;
        ctx.body = { message: '提交失败' };
    } finally {
        connection.release();
    }
});

export default router;
