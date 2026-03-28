import { useState } from 'react'
import { Routes, Route, useNavigate } from 'react-router-dom'
import BoardPage from './pages/BoardPage'
import ControlPage from './pages/ControlPage'

function HomePage() {
  const [roomName, setRoomName] = useState('')
  const navigate = useNavigate()

  const createRoom = () => {
    const roomId = roomName.trim().toLowerCase().replace(/\s+/g, '-') || `room-${Date.now()}`
    navigate(`/control/${roomId}`)
  }

  return (
    <div className="flex items-center justify-center min-h-screen bg-slate-900 text-slate-200">
      <div className="text-center">
        <h1 className="text-2xl font-bold mb-2">📋 即時教學看板</h1>
        <p className="text-slate-400 mb-6">AI 即時生成教學卡片，學員同步觀看</p>
        <div className="flex gap-2 max-w-sm mx-auto">
          <input
            type="text"
            value={roomName}
            onChange={(e) => setRoomName(e.target.value)}
            placeholder="課程名稱（例如：React 入門）"
            className="flex-1 bg-slate-800 border border-slate-700 rounded-md px-3 py-2 text-sm text-slate-200 placeholder-slate-500 focus:outline-none focus:border-indigo-500"
            onKeyDown={(e) => e.key === 'Enter' && createRoom()}
          />
          <button
            onClick={createRoom}
            className="bg-indigo-600 hover:bg-indigo-500 text-white px-4 py-2 rounded-md text-sm font-medium transition-colors"
          >
            建立房間
          </button>
        </div>
      </div>
    </div>
  )
}

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<HomePage />} />
      <Route path="/room/:roomId" element={<BoardPage />} />
      <Route path="/control/:roomId" element={<ControlPage />} />
    </Routes>
  )
}
