import { Routes, Route } from 'react-router-dom'
import BoardPage from './pages/BoardPage'
import ControlPage from './pages/ControlPage'

export default function App() {
  return (
    <Routes>
      <Route path="/room/:roomId" element={<BoardPage />} />
      <Route path="/control/:roomId" element={<ControlPage />} />
      <Route
        path="/"
        element={
          <div className="flex items-center justify-center min-h-screen bg-slate-900 text-slate-200">
            <div className="text-center">
              <h1 className="text-2xl font-bold mb-4">即時教學看板</h1>
              <p className="text-slate-400">請從控制面板建立房間</p>
            </div>
          </div>
        }
      />
    </Routes>
  )
}
