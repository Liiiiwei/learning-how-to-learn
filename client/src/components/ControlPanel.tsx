import type { CategoryId } from "../types";
import TranscriptDisplay from "./TranscriptDisplay";
import TriggerButtons from "./TriggerButtons";

interface ControlPanelProps {
  transcriptText: string;
  isListening: boolean;
  isGenerating: boolean;
  onlineCount: number;
  roomId: string;
  audioLevel: number;
  onTrigger: (category: CategoryId) => void;
  onToggleListening: () => void;
  onExport: () => void;
}

export default function ControlPanel({
  transcriptText,
  isListening,
  isGenerating,
  onlineCount,
  roomId,
  audioLevel,
  onTrigger,
  onToggleListening,
  onExport,
}: ControlPanelProps) {
  const boardUrl = `${window.location.origin}/room/${roomId}`;

  const copyLink = () => {
    navigator.clipboard.writeText(boardUrl);
  };

  return (
    <div className="w-full md:w-[380px] bg-slate-900 text-slate-200 rounded-xl p-5 flex flex-col gap-5 border border-slate-800">
      {/* 狀態列 */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <span
            className={`w-2 h-2 rounded-full ${isListening ? "bg-green-500 animate-pulse" : "bg-slate-600"}`}
          />
          <span className="text-xs font-medium text-slate-400">
            {isListening ? "收音中" : "已暫停"}
          </span>
        </div>
        <span className="text-xs text-slate-500">{onlineCount} 人在線</span>
      </div>

      {/* 音量指示器 */}
      {isListening && (
        <div className="flex items-center gap-2.5">
          <span className="text-[11px] text-slate-500 shrink-0">音量</span>
          <div className="flex-1 flex items-end gap-[3px] h-4">
            {Array.from({ length: 20 }, (_, i) => {
              const threshold = (i + 1) / 20;
              const active = audioLevel >= threshold;
              const color =
                i < 12
                  ? "bg-green-500"
                  : i < 16
                    ? "bg-yellow-500"
                    : "bg-red-500";
              return (
                <div
                  key={i}
                  className={`flex-1 rounded-[1px] transition-all duration-75 ${
                    active ? color : "bg-slate-800"
                  }`}
                  style={{ height: `${40 + (i / 19) * 60}%` }}
                />
              );
            })}
          </div>
          <span className="text-[11px] text-slate-600 font-mono w-8 text-right">
            {Math.round(audioLevel * 100)}
          </span>
        </div>
      )}

      <TranscriptDisplay text={transcriptText} />
      <TriggerButtons onTrigger={onTrigger} isGenerating={isGenerating} />

      {/* 工具列 */}
      <div className="flex gap-2 pt-1 border-t border-slate-800">
        <button
          onClick={onToggleListening}
          className="flex-1 h-11 rounded-lg text-xs font-medium transition-colors bg-slate-800 text-slate-300 hover:bg-slate-700 active:bg-slate-600"
        >
          {isListening ? "暫停收音" : "開始收音"}
        </button>
        <button
          onClick={copyLink}
          className="h-11 px-4 rounded-lg text-xs font-medium transition-colors bg-slate-800 text-slate-300 hover:bg-slate-700 active:bg-slate-600"
          title="複製學員連結"
        >
          複製連結
        </button>
        <button
          onClick={onExport}
          className="h-11 px-4 rounded-lg text-xs font-medium transition-colors bg-slate-800 text-slate-300 hover:bg-slate-700 active:bg-slate-600"
          title="匯出卡片"
        >
          匯出
        </button>
      </div>
    </div>
  );
}
