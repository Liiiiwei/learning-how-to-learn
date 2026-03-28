import { DEFAULT_CATEGORIES, type CategoryId } from '../types'

interface TriggerButtonsProps {
  onTrigger: (category: CategoryId) => void
  isGenerating: boolean
}

const SHORTCUT_LABELS: Record<CategoryId, string> = {
  concept: '⌘1',
  example: '⌘2',
  tips: '⌘3',
  advanced: '⌘4',
}

export default function TriggerButtons({ onTrigger, isGenerating }: TriggerButtonsProps) {
  return (
    <div>
      <div className="text-[10px] uppercase text-slate-500 mb-1.5 tracking-wider">
        生成卡片
      </div>
      <div className="grid grid-cols-4 gap-1.5">
        {DEFAULT_CATEGORIES.map((cat) => (
          <button
            key={cat.id}
            onClick={() => onTrigger(cat.id)}
            disabled={isGenerating}
            className="flex flex-col items-center gap-0.5 py-2 rounded-md text-white text-xs transition-opacity disabled:opacity-50"
            style={{ backgroundColor: cat.color }}
          >
            <span>
              {cat.icon} {cat.label}
            </span>
            <span className="text-[9px] opacity-70">{SHORTCUT_LABELS[cat.id]}</span>
          </button>
        ))}
      </div>
    </div>
  )
}
