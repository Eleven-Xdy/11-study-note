import React from 'react'
import './App.css'
import './main.jsx'

function App() {
    let question = '帮我列出当前目录下的所有文件和文件夹'

    const update = async () => {
        const res = await fetch('http://localhost:3000/tools',{
            method:'POST',
            headers:{
                'Content-Type':'application/json'
            },
            body:
            JSON.stringify({
                question
            })
        })
        const data = await res.json()
        console.log(data)
    }

    return (
        <div className="App">
            <div>
                <input type='text' defaultValue={question} onChange={(e) => {question =e.target.value}}  />
                <button onClick={update}>提交</button>
            </div>

            <div className="output">
                <div className="output-item">
                    <div className="think">思考中</div>
                    <div className="result"></div>
                </div>
            </div>
        </div>
    )
}

export default App