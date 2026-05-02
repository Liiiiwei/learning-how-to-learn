import { useEffect, useRef } from "react";

interface TranscriptDisplayProps {
  text: string;
}

export default function TranscriptDisplay({ text }: TranscriptDisplayProps) {
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (containerRef.current) {
      containerRef.current.scrollTop = containerRef.current.scrollHeight;
    }
  }, [text]);

  return (
    <div>
      <div className="text-xs font-medium text-slate-500 mb-2">即時逐字稿</div>
      <div
        ref={containerRef}
        className="bg-slate-950 border border-slate-800 rounded-lg p-3 h-[80px] overflow-y-auto text-xs text-slate-400 leading-relaxed font-mono"
      >
        {text || (
          <span className="text-slate-600 font-sans">等待語音輸入...</span>
        )}
      </div>
    </div>
  );
}
