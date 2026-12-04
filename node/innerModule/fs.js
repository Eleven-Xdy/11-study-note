const http = require('node:http')
const fs = require('node:fs')

//返回图片文件
const server = http.createServer((req, res) => {  
    const data = fs.readFileSync('./avatar.jpg')
    res.end(data)
}) 


// if(req.url === '/avatar'){
//      const data = fs.readFileSync('./avatar.jpg')
//     res.end(data)
// }else if(req.url === '/info'){
//     res.writeHead(200, {'Content-Type': 'text/plain;charset=utf-8'})
//     res.end(info);
// } else {
//     res.end('404 not found')
// }

server.listen(3001, ()=>{
    console.log('服务器启动成功')
})
