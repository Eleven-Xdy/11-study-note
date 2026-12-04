const { Buffer } = require('node:buffer') // 引入Buffer模块

const buf = Buffer.from('hello world', 'utf-8')  // 创建一个Buffer对象
console.log(buf + '') // 转换为字符串

