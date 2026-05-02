import { useParams } from "react-router-dom";
import { useState, useCallback, useEffect, useRef } from "react";
import { useWebSocket } from "../hooks/useWebSocket";
import { useSpeechRecognition } from "../hooks/useSpeechRecognition";
import { useKeyboardShortcut } from "../hooks/useKeyboardShortcut";
import { useAudioLevel } from "../hooks/useAudioLevel";
import Board from "../components/Board";
import ControlPanel from "../components/ControlPanel";
import type { Card, CategoryId, ServerMessage } from "../types";

export default function ControlPage() {
  const { roomId } = useParams<{ roomId: string }>();
  const [cards, setCards] = useState<Card[]>([]);
  const [onlineCount, setOnlineCount] = useState(0);
  const [isGenerating, setIsGenerating] = useState(false);
  const [joined, setJoined] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const errorTimerRef = useRef<ReturnType<typeof setTimeout>>();

  // 用 ref 打破循環依賴：autoTrigger 需要 send 和 getBufferedTranscript，
  // 但它們都在後面才宣告
  const sendRef = useRef<(msg: any) => void>(() => {});
  const getBufferedTranscriptRef = useRef<() => string>(() => "");
  const isGeneratingRef = useRef(isGenerating);
  isGeneratingRef.current = isGenerating;

  const autoTrigger = useCallback(() => {
    if (!roomId || isGeneratingRef.current) return;
    const transcript = getBufferedTranscriptRef.current();
    if (!transcript.trim()) return;
    // 自動觸發不指定分類，讓 AI 自己判斷
    sendRef.current({ type: "generate-card", roomId, transcript });
  }, [roomId]);

  const {
    isListening,
    currentText,
    startListening,
    stopListening,
    getBufferedTranscript,
  } = useSpeechRecognition(autoTrigger);

  getBufferedTranscriptRef.current = getBufferedTranscript;

  const handleMessage = useCallback(
    (msg: ServerMessage) => {
      switch (msg.type) {
        case "room-created":
          setJoined(true);
          break;
        case "room-joined":
          setCards(msg.cards);
          setOnlineCount(msg.onlineCount);
          setJoined(true);
          break;
        case "card-added":
          setCards((prev) => [...prev, msg.card]);
          setIsGenerating(false);
          break;
        case "card-deleted":
          setCards((prev) => prev.filter((c) => c.id !== msg.cardId));
          break;
        case "card-generating":
          setIsGenerating(true);
          break;
        case "online-count":
          setOnlineCount(msg.count);
          break;
        case "export-result": {
          const blob = new Blob([msg.markdown], { type: "text/markdown" });
          const url = URL.createObjectURL(blob);
          const a = document.createElement("a");
          a.href = url;
          a.download = `${roomId}-cards.md`;
          a.click();
          URL.revokeObjectURL(url);
          break;
        }
        case "error":
          setIsGenerating(false);
          clearTimeout(errorTimerRef.current);
          setErrorMsg(msg.message);
          errorTimerRef.current = setTimeout(() => setErrorMsg(null), 4000);
          break;
      }
    },
    [roomId],
  );

  const { send, isConnected } = useWebSocket({ onMessage: handleMessage });
  sendRef.current = send;

  useEffect(() => {
    return () => clearTimeout(errorTimerRef.current);
  }, []);

  useEffect(() => {
    if (isConnected && roomId && !joined) {
      // 教師端先建立房間，建立後由 room-created 回呼設定 joined
      send({ type: "create-room", roomName: roomId });
    }
  }, [isConnected, roomId, joined, send]);

  useEffect(() => {
    if (joined && !isListening) {
      startListening();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps -- 僅在 joined 變化時自動開始收音
  }, [joined]);

  const triggerCardGeneration = useCallback(
    (category: CategoryId) => {
      if (!roomId || isGenerating) return;
      const transcript = getBufferedTranscript();
      if (!transcript.trim()) return;
      send({ type: "generate-card", roomId, transcript, category });
    },
    [roomId, isGenerating, send, getBufferedTranscript],
  );

  const handleDeleteCard = useCallback(
    (cardId: string) => {
      if (!roomId) return;
      send({ type: "delete-card", roomId, cardId });
    },
    [roomId, send],
  );

  const handleExport = useCallback(() => {
    if (!roomId) return;
    send({ type: "export-cards", roomId });
  }, [roomId, send]);

  const audioLevel = useAudioLevel();

  useKeyboardShortcut(triggerCardGeneration);

  const toggleListening = () => {
    if (isListening) {
      stopListening();
      audioLevel.stop();
    } else {
      startListening();
      audioLevel.start();
    }
  };

  // joined 時同步啟動音量監測
  useEffect(() => {
    if (joined && !audioLevel.isActive) {
      audioLevel.start();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [joined]);

  return (
    <div className="min-h-screen bg-slate-950 flex flex-col md:flex-row gap-4 p-4 md:p-6">
      {errorMsg && (
        <div className="fixed top-4 left-1/2 -translate-x-1/2 bg-red-900/90 text-red-200 px-4 py-2 rounded-lg text-sm z-50 shadow-lg">
          {errorMsg}
        </div>
      )}
      <ControlPanel
        transcriptText={currentText}
        isListening={isListening}
        isGenerating={isGenerating}
        onlineCount={onlineCount}
        roomId={roomId || ""}
        audioLevel={audioLevel.level}
        onTrigger={triggerCardGeneration}
        onToggleListening={toggleListening}
        onExport={handleExport}
      />
      <Board
        roomName={roomId}
        cards={cards}
        onlineCount={onlineCount}
        onDeleteCard={handleDeleteCard}
      />
    </div>
  );
}
