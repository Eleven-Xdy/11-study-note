const http = require('node:http')
const fs = require('node:fs')

//一个http服务器
const server = http.createServer((req, res) => {   //req请求对象 res响应对象
if(req.url === '/home'){
    res.end('欢迎进入首页');
}else if(req.url === '/about'){
    res.writeHead(200, {'Content-Type': 'text/plain;charset=utf-8'})
    res.end('欢迎进入关于页面')
}else{
    res.end('404 not found')
}
})

server.listen(3001, ()=>{
    console.log('服务器启动成功')
})
