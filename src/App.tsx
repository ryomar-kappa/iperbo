import { useState } from 'react'
import GameLobby from './components/GameLobby'
import './App.css'

function App() {
  return (
    <div style={{ padding: '20px', background: '#1e3c72', minHeight: '100vh', color: 'white' }}>
      <h1>🎮 ポケモンカード対戦アプリ - テスト中</h1>
      <p>✅ App.tsxが正常に読み込まれました</p>
      <GameLobby />
    </div>
  )
}

export default App