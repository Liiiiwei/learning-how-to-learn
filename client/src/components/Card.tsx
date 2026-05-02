import type { Card as CardType, CategoryId } from "../types";

const BORDER_COLORS: Record<CategoryId, string> = {
  concept: "border-l-concept",
  example: "border-l-example",
  tips: "border-l-tips",
  advanced: "border-l-advanced",
};

interface CardProps {
  card: CardType;
  onDelete?: (cardId: string) => void;
}

export default function Card({ card, onDelete }: CardProps) {
  return (
    <div
      className={`bg-slate-800/60 rounded-lg p-3 mb-2 border-l-[3px] ${BORDER_COLORS[card.category]} animate-card-in`}
    >
      <div className="font-semibold text-sm mb-1 text-slate-200">
        {card.title}
      </div>
      <div className="text-xs text-slate-400 leading-relaxed">
        {card.summary}
      </div>
      <div className="flex justify-between items-center mt-2.5">
        <span className="text-[11px] text-slate-600 font-mono">
          {card.timestamp}
        </span>
        {onDelete && (
          <button
            onClick={() => onDelete(card.id)}
            className="h-7 px-2 -mr-1 rounded text-xs text-slate-500 hover:text-red-400 hover:bg-red-400/10 active:bg-red-400/20 transition-colors"
          >
            刪除
          </button>
        )}
      </div>
    </div>
  );
}
