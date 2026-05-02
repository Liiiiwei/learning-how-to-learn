import type { Card as CardType } from "../types";
import { DEFAULT_CATEGORIES } from "../types";
import CategorySection from "./CategorySection";

interface BoardProps {
  roomName?: string;
  cards: CardType[];
  onlineCount: number;
  onDeleteCard?: (cardId: string) => void;
}

export default function Board({
  roomName,
  cards,
  onlineCount,
  onDeleteCard,
}: BoardProps) {
  const decodedName = roomName
    ? (() => {
        try {
          return decodeURIComponent(roomName);
        } catch {
          return roomName;
        }
      })().replace(/-/g, " ")
    : "教學看板";

  return (
    <div className="w-full md:w-[320px] min-h-[50vh] md:min-h-screen bg-slate-900 text-slate-200 flex flex-col rounded-xl md:rounded-none border border-slate-800 md:border-0">
      <div className="flex justify-between items-center px-4 py-3 border-b border-slate-800">
        <span className="font-semibold text-sm">{decodedName}</span>
        <span className="text-xs text-slate-500 tabular-nums">
          {onlineCount} 人在線
        </span>
      </div>
      <div className="flex-1 overflow-y-auto p-3">
        {cards.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-full text-center py-16">
            <div className="w-10 h-10 rounded-full bg-slate-800 flex items-center justify-center mb-3">
              <svg
                className="w-5 h-5 text-slate-600"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
                strokeWidth={1.5}
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M19.5 14.25v-2.625a3.375 3.375 0 0 0-3.375-3.375h-1.5A1.125 1.125 0 0 1 13.5 7.125v-1.5a3.375 3.375 0 0 0-3.375-3.375H8.25m2.25 0H5.625c-.621 0-1.125.504-1.125 1.125v17.25c0 .621.504 1.125 1.125 1.125h12.75c.621 0 1.125-.504 1.125-1.125V11.25a9 9 0 0 0-9-9Z"
                />
              </svg>
            </div>
            <p className="text-sm text-slate-500">還沒有卡片</p>
            <p className="text-xs text-slate-600 mt-1">
              教師按下快捷鍵後會出現在這裡
            </p>
          </div>
        ) : (
          DEFAULT_CATEGORIES.map((cat) => {
            const catCards = cards.filter((c) => c.category === cat.id);
            if (catCards.length === 0) return null;
            return (
              <CategorySection
                key={cat.id}
                category={cat}
                cards={catCards}
                onDeleteCard={onDeleteCard}
              />
            );
          })
        )}
      </div>
    </div>
  );
}
