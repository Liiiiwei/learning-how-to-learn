export type CategoryId = "concept" | "example" | "tips" | "advanced";

export interface Category {
  id: CategoryId;
  label: string;
  color: string;
  icon: string;
}

export const DEFAULT_CATEGORIES: Category[] = [
  { id: "concept", label: "概念", color: "#6366f1", icon: "💡" },
  { id: "example", label: "案例", color: "#f59e0b", icon: "📖" },
  { id: "tips", label: "技巧", color: "#10b981", icon: "🔧" },
  { id: "advanced", label: "進階", color: "#ef4444", icon: "🚀" },
];

export interface Card {
  id: string;
  title: string;
  summary: string;
  category: CategoryId;
  timestamp: string;
  createdAt: string;
}

export type ClientMessage =
  | { type: "create-room"; roomName: string }
  | { type: "join-room"; roomId: string }
  | {
      type: "generate-card";
      roomId: string;
      transcript: string;
      category?: CategoryId;
    }
  | { type: "delete-card"; roomId: string; cardId: string }
  | { type: "export-cards"; roomId: string };

export type ServerMessage =
  | { type: "room-created"; roomId: string; roomName: string }
  | { type: "room-joined"; roomId: string; cards: Card[]; onlineCount: number }
  | { type: "card-added"; card: Card }
  | { type: "card-deleted"; cardId: string }
  | { type: "card-generating"; category: CategoryId }
  | { type: "online-count"; count: number }
  | { type: "export-result"; cards: Card[]; markdown: string }
  | { type: "error"; message: string };
