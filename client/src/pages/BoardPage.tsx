import { useParams } from "react-router-dom";
import { useState, useCallback, useEffect } from "react";
import { useWebSocket } from "../hooks/useWebSocket";
import Board from "../components/Board";
import type { Card, ServerMessage } from "../types";

export default function BoardPage() {
  const { roomId } = useParams<{ roomId: string }>();
  const [cards, setCards] = useState<Card[]>([]);
  const [onlineCount, setOnlineCount] = useState(0);
  const [joined, setJoined] = useState(false);

  const handleMessage = useCallback((msg: ServerMessage) => {
    switch (msg.type) {
      case "room-joined":
        setCards(msg.cards);
        setOnlineCount(msg.onlineCount);
        setJoined(true);
        break;
      case "card-added":
        setCards((prev) => [...prev, msg.card]);
        break;
      case "card-deleted":
        setCards((prev) => prev.filter((c) => c.id !== msg.cardId));
        break;
      case "online-count":
        setOnlineCount(msg.count);
        break;
    }
  }, []);

  const { send, isConnected } = useWebSocket({ onMessage: handleMessage });

  useEffect(() => {
    if (isConnected && roomId && !joined) {
      send({ type: "join-room", roomId });
    }
  }, [isConnected, roomId, joined, send]);

  return (
    <div className="min-h-screen bg-slate-950 flex justify-center p-4 md:p-0">
      <Board roomName={roomId} cards={cards} onlineCount={onlineCount} />
    </div>
  );
}
