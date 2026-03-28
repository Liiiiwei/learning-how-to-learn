import type { Card as CardType, CategoryId } from '../types'

const BORDER_COLORS: Record<CategoryId, string> = {
  concept: 'border-l-concept',
  example: 'border-l-example',
  tips: 'border-l-tips',
  advanced: 'border-l-advanced',
}

interface CardProps {
  card: CardType
  onDelete?: (cardId: string) => void
}

export default function Card({ card, onDelete }: CardProps) {
  return (
    <div
      className={`bg-slate-800 rounded-md p-3 mb-2 border-l-[3px] ${BORDER_COLORS[card.category]} animate-fade-in`}
    >
      <div className="font-bold text-sm mb-1">{card.title}</div>
      <div className="text-xs text-slate-400 leading-relaxed">{card.summary}</div>
      <div className="flex justify-between items-center mt-2">
        <span className="text-[10px] text-slate-500">{card.timestamp}</span>
        {onDelete && (
          <button
            onClick={() => onDelete(card.id)}
            className="text-[10px] text-slate-500 hover:text-red-400 transition-colors"
          >
            刪除
          </button>
        )}
      </div>
    </div>
  )
}
