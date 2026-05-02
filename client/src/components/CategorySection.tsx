import type { Card as CardType, Category } from "../types";
import Card from "./Card";

interface CategorySectionProps {
  category: Category;
  cards: CardType[];
  onDeleteCard?: (cardId: string) => void;
}

export default function CategorySection({
  category,
  cards,
  onDeleteCard,
}: CategorySectionProps) {
  return (
    <div className="mb-4">
      <div className="flex items-center gap-2 mb-2 py-1">
        <div
          className="w-2 h-2 rounded-full"
          style={{ backgroundColor: category.color }}
        />
        <span
          className="text-xs font-semibold tracking-wide"
          style={{ color: category.color }}
        >
          {category.label}
        </span>
        <div className="flex-1 h-px bg-slate-800" />
        <span className="text-[11px] text-slate-600 tabular-nums">
          {cards.length}
        </span>
      </div>
      {cards.map((card) => (
        <Card key={card.id} card={card} onDelete={onDeleteCard} />
      ))}
    </div>
  );
}
