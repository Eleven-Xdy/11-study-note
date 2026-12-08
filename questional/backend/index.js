import Koa from 'koa';
const app = new Koa();
import cors from '@koa/cors';
import bodyParser from '@koa/bodyparser';
import homeRouter from './routes/home.js';
import questionRouter from './routes/question.js';

app.use(cors());//开启CORS，允许跨域请求
app.use(bodyParser({ enableTypes: ['json'] }));//解析JSON请求体


app.use(homeRouter.routes());
app.use(questionRouter.routes());

// app.use((ctx) => {
//     ctx.body = 'hello world';
// })

app.listen(3000, () => {
    console.log('server is running at port 3000');
})
