import { DEFAULT_CATEGORIES, type CategoryId } from "../types";

interface TriggerButtonsProps {
  onTrigger: (category: CategoryId) => void;
  isGenerating: boolean;
}

const SHORTCUT_LABELS: Record<CategoryId, string> = {
  concept: "⌘1",
  example: "⌘2",
  tips: "⌘3",
  advanced: "⌘4",
};

export default function TriggerButtons({
  onTrigger,
  isGenerating,
}: TriggerButtonsProps) {
  return (
    <div>
      <div className="text-xs font-medium text-slate-500 mb-2">生成卡片</div>
      <div className="grid grid-cols-2 gap-2">
        {DEFAULT_CATEGORIES.map((cat) => (
          <button
            key={cat.id}
            onClick={() => onTrigger(cat.id)}
            disabled={isGenerating}
            className="h-11 flex items-center justify-center gap-2.5 rounded-lg text-sm font-medium transition-all disabled:opacity-40 disabled:cursor-not-allowed bg-slate-800 text-slate-300 hover:bg-slate-700 hover:text-slate-200 active:bg-slate-600"
          >
            <span
              className="w-2 h-2 rounded-full shrink-0"
              style={{ backgroundColor: cat.color }}
            />
            <span>{cat.label}</span>
            <kbd className="text-[10px] text-slate-500 bg-slate-700/60 px-1.5 py-0.5 rounded font-mono">
              {SHORTCUT_LABELS[cat.id]}
            </kbd>
          </button>
        ))}
      </div>
    </div>
  );
}
