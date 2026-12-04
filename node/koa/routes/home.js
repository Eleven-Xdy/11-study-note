const Router = require('@koa/router')
const router = new Router()
const fs = require('node:fs')

router.get('/home', (ctx) => {
    const page = fs.readFileSync('./template/home.html')
    ctx.body = (page);

    ctx.body = page.toString()
})

router.get('/about', (ctx) => {
    ctx.body = fs.readFileSync('./template/about.html')
    ctx.body = ctx.body.toString()
})

module.exports = router

//后端输出html页面给前端
