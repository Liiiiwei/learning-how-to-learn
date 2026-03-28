import type { CategoryId } from '../types'
import TranscriptDisplay from './TranscriptDisplay'
import TriggerButtons from './TriggerButtons'

interface ControlPanelProps {
  transcriptText: string
  isListening: boolean
  isGenerating: boolean
  onlineCount: number
  roomId: string
  onTrigger: (category: CategoryId) => void
  onToggleListening: () => void
  onExport: () => void
}

export default function ControlPanel({
  transcriptText,
  isListening,
  isGenerating,
  onlineCount,
  roomId,
  onTrigger,
  onToggleListening,
  onExport,
}: ControlPanelProps) {
  const boardUrl = `${window.location.origin}/room/${roomId}`

  const copyLink = () => {
    navigator.clipboard.writeText(boardUrl)
  }

  return (
    <div className="w-[380px] bg-slate-800 text-slate-200 rounded-lg p-4 flex flex-col gap-4">
      <TranscriptDisplay text={transcriptText} />
      <TriggerButtons onTrigger={onTrigger} isGenerating={isGenerating} />
      <div className="flex justify-between items-center text-slate-500 text-xs">
        <span>
          {isListening ? '🟢' : '🔴'} {isListening ? '收音中' : '已暫停'} ｜ 👥 {onlineCount} 人在線
        </span>
        <div className="flex gap-2">
          <button onClick={onToggleListening} className="hover:text-slate-300 transition-colors">
            {isListening ? '⏸️' : '▶️'}
          </button>
          <button onClick={copyLink} className="hover:text-slate-300 transition-colors" title="複製學員連結">
            🔗
          </button>
          <button onClick={onExport} className="hover:text-slate-300 transition-colors" title="匯出卡片">
            📥
          </button>
        </div>
      </div>
    </div>
  )
}
