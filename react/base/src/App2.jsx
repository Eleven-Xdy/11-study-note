import React from 'react'
import Home from './Home.jsx'
import About from './about.jsx'
import { useState } from 'react'


function App2() {
    const [nav, setNav] = useState('home')
    return (
        <div>
            <div className='header' style={{ backgroundColor: 'red' }}>
                <div onClick={() => { setNav('home') }}>首页</div>
                <div onClick={() => { setNav('about') }}>关于</div>

            </div>
            <div className='content'>
                {nav === 'home' ? <Home></Home> : <About></About>}
            </div>
        </div>
    )
}

export default App2