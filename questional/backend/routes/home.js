//问卷调查首页需要的接口
import Router from '@koa/router';
const router = new Router();
import db from '../config/db.js';

router.get('/test', async (ctx) => {
    //从questions表中找出第一条数据
    const [rows] = await db.query('SELECT * FROM questions LIMIT 1');
    //将查询到的数据返回给前端
    ctx.body = rows[0];
})

router.get('/home', async (ctx) => {  //定义首页接口
    //找到总题目数量20条
    const [rows] = await db.query('SELECT COUNT(*) FROM questions');
    
    ctx.body = {
        total: rows[0]['COUNT(*)'],
        questions_list_count: 5,
    }
})

export default router;
