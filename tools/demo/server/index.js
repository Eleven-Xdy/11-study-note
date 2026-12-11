import express from 'express'
const app = express()
import cors from 'cors'
import axios from 'axios'

//允许跨域
app.use(cors())

app.use(express.json())  // 解析请求体为json格式

app.post('/chat', async (req, res) => {
    //获取前端传过来的参数
    const { question } = req.body
    //将任务传给模型
    const response = await axios.post('http://localhost:11434/api/chat', {
        headers: {
            'Content-Type': 'application/json'
        },
        body: JSON.stringify({
            model: 'deepseek-r1:1.5b',
            messages: [
                {
                    role: 'system', content: '你是一个AI助手 如果有需要 你可以调用DirFiles工具来查找目录下的文件和文件夹'
                },
                {
                    role: 'user', content: question
                }
            ],
            stream: false,
            tools: ['DirFiles']
        })
    })


    res.json({
        code: 1,
        data: response.data
    })
})



