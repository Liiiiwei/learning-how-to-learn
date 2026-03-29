import type { Card as CardType, Category } from '../types'
import Card from './Card'

interface CategorySectionProps {
  category: Category
  cards: CardType[]
  onDeleteCard?: (cardId: string) => void
}

export default function CategorySection({ category, cards, onDeleteCard }: CategorySectionProps) {
  return (
    <div className="mb-3">
      <div className="flex items-center gap-1.5 mb-1.5 py-1">
        <div
          className="w-2.5 h-2.5 rounded-sm"
          style={{ backgroundColor: category.color }}
        />
        <span
          className="text-xs font-bold tracking-wide"
          style={{ color: category.color }}
        >
          {category.label}
        </span>
        <div className="flex-1 h-px bg-slate-700" />
        <span className="text-xs text-slate-500">{cards.length}</span>
      </div>
      {cards.length === 0 ? (
        <div className="text-center py-3 text-slate-600 text-xs">等待生成中...</div>
      ) : (
        cards.map((card) => (
          <Card key={card.id} card={card} onDelete={onDeleteCard} />
        ))
      )}
    </div>
  )
}
