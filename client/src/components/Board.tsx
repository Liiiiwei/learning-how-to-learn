import type { Card as CardType } from '../types'
import { DEFAULT_CATEGORIES } from '../types'
import CategorySection from './CategorySection'

interface BoardProps {
  roomName?: string
  cards: CardType[]
  onlineCount: number
  onDeleteCard?: (cardId: string) => void
}

export default function Board({ roomName, cards, onlineCount, onDeleteCard }: BoardProps) {
  return (
    <div className="w-full md:w-[300px] min-h-[50vh] md:min-h-screen bg-slate-900 text-slate-200 flex flex-col rounded-lg md:rounded-none">
      <div className="flex justify-between items-center px-3 py-2.5 bg-slate-800 border-b border-slate-700">
        <span className="font-bold text-sm">📋 {roomName ? (() => { try { return decodeURIComponent(roomName) } catch { return roomName } })().replace(/-/g, ' ') : '教學看板'}</span>
        <span className="text-xs text-slate-500">👥 {onlineCount}</span>
      </div>
      <div className="flex-1 overflow-y-auto p-2">
        {DEFAULT_CATEGORIES.map((cat) => (
          <CategorySection
            key={cat.id}
            category={cat}
            cards={cards.filter((c) => c.category === cat.id)}
            onDeleteCard={onDeleteCard}
          />
        ))}
      </div>
    </div>
  )
}
