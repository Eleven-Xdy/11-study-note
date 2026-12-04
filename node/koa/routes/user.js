const Router = require('@koa/router')
const router = new Router()
const userRouter = require('./router/user')

app.use(userRouter.routes())

router.get('/login', (ctx) => {
    ctx.body = '登录页'
})

router.get('/register', (ctx) => {
    ctx.body = {
        code: 200,
        msg: '注册成功'
    }
})

module.exports = router
