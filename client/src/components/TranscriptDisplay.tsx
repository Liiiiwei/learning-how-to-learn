import { useEffect, useRef } from 'react'

interface TranscriptDisplayProps {
  text: string
}

export default function TranscriptDisplay({ text }: TranscriptDisplayProps) {
  const containerRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (containerRef.current) {
      containerRef.current.scrollTop = containerRef.current.scrollHeight
    }
  }, [text])

  return (
    <div>
      <div className="text-[10px] uppercase text-slate-500 mb-1.5 tracking-wider">
        🎤 即時逐字稿
      </div>
      <div
        ref={containerRef}
        className="bg-slate-900 border border-slate-700 rounded-md p-2.5 h-[70px] overflow-y-auto text-xs text-slate-400 leading-relaxed"
      >
        {text || <span className="text-slate-600">等待語音輸入...</span>}
      </div>
    </div>
  )
}
