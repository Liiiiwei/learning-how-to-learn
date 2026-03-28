import { useParams } from 'react-router-dom'

export default function ControlPage() {
  const { roomId } = useParams<{ roomId: string }>()
  return (
    <div className="min-h-screen bg-slate-900 text-slate-200 p-4">
      <p>控制面板 — 房間：{roomId}</p>
    </div>
  )
}
