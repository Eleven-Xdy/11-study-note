
const http = require('http')
const server = http.createServer((req, res) => {

   if (req.url === '/login') {
    //获取前端传递的用户名和密码
   //取数据库中查询是否有该用户
   //如果有 则登录成功
   //如果没有 则登录失败
   //返回给客户端登录结果
   res.end('登录成功')

   }else if (req.url === '/home') {
    //检验当前请求权限是否合法
    //去数据库中获取用户信息
    //返回给客户端用户信息

   }else if (req.url === '/userINfo') {
    //检验当前请求权限是否合法
    //去数据库中获取用户信息
    //返回给客户端用户信息
}
})

server.listen(3000)