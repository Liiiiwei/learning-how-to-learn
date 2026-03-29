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
    <div className="w-full md:w-[380px] bg-slate-800 text-slate-200 rounded-lg p-4 flex flex-col gap-4">
      <TranscriptDisplay text={transcriptText} />
      <TriggerButtons onTrigger={onTrigger} isGenerating={isGenerating} />
      <div className="flex justify-between items-center text-slate-500 text-xs">
        <span className="flex items-center gap-1.5">
          <span className={`w-2 h-2 rounded-full ${isListening ? 'bg-green-500' : 'bg-red-500'}`} />
          {isListening ? '收音中' : '已暫停'} ｜ 👥 {onlineCount} 人在線
        </span>
        <div className="flex gap-1">
          <button
            onClick={onToggleListening}
            className="px-2 py-1 rounded hover:bg-slate-700 hover:text-slate-300 transition-colors"
          >
            {isListening ? '暫停' : '開始'}
          </button>
          <button
            onClick={copyLink}
            className="px-2 py-1 rounded hover:bg-slate-700 hover:text-slate-300 transition-colors"
            title="複製學員連結"
          >
            連結
          </button>
          <button
            onClick={onExport}
            className="px-2 py-1 rounded hover:bg-slate-700 hover:text-slate-300 transition-colors"
            title="匯出卡片"
          >
            匯出
          </button>
        </div>
      </div>
    </div>
  )
}
