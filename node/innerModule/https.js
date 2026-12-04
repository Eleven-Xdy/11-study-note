const https = require('node:https')

https.get(
    'https://www.baidu.com',
    (res) => {
        let chunk = ''

        res.on('data', (data) => {
            chunk += data
        })
        res.on('end', () => {
            console.log(chunk)
        })
        })
        console.log(res.statusCode)
    
