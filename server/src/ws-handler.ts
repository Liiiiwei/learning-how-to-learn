import type {
  Card,
  CategoryId,
  ClientMessage,
  ServerMessage,
} from "./types.js";
import type { RoomManager } from "./room-manager.js";

type SendFn = (msg: ServerMessage) => void;
type BroadcastFn = (roomId: string, msg: ServerMessage) => void;
type GenerateCardFn = (
  transcript: string,
  category?: CategoryId,
) => Promise<Card>;

// 回傳連線所屬的 roomId，供呼叫端追蹤
export async function handleMessage(
  msg: ClientMessage,
  connectionId: string,
  roomManager: RoomManager,
  send: SendFn,
  broadcast: BroadcastFn,
  generateCard: GenerateCardFn,
): Promise<string | undefined> {
  switch (msg.type) {
    case "create-room": {
      const room = roomManager.createRoom(msg.roomName);
      roomManager.addConnection(room.id, connectionId);
      send({ type: "room-created", roomId: room.id, roomName: room.name });
      return room.id;
    }
    case "join-room": {
      const room = roomManager.getRoom(msg.roomId);
      if (!room) {
        send({ type: "error", message: `房間 ${msg.roomId} 不存在` });
        return undefined;
      }
      roomManager.addConnection(msg.roomId, connectionId);
      send({
        type: "room-joined",
        roomId: room.id,
        cards: room.cards,
        onlineCount: roomManager.getOnlineCount(msg.roomId),
      });
      broadcast(msg.roomId, {
        type: "online-count",
        count: roomManager.getOnlineCount(msg.roomId),
      });
      return room.id;
    }
    case "generate-card": {
      // 自動觸發時 category 可能是 undefined，先用 'concept' 作為 generating 動畫的預設
      broadcast(msg.roomId, {
        type: "card-generating",
        category: msg.category ?? "concept",
      });
      try {
        const card = await generateCard(msg.transcript, msg.category);
        roomManager.addCard(msg.roomId, card);
        broadcast(msg.roomId, { type: "card-added", card });
      } catch (error) {
        send({
          type: "error",
          message: `卡片生成失敗：${error instanceof Error ? error.message : "未知錯誤"}`,
        });
      }
      break;
    }
    case "delete-card": {
      roomManager.deleteCard(msg.roomId, msg.cardId);
      broadcast(msg.roomId, { type: "card-deleted", cardId: msg.cardId });
      break;
    }
    case "export-cards": {
      const room = roomManager.getRoom(msg.roomId);
      if (!room) {
        send({ type: "error", message: `房間 ${msg.roomId} 不存在` });
        return undefined;
      }
      send({
        type: "export-result",
        cards: room.cards,
        markdown: roomManager.exportAsMarkdown(msg.roomId),
      });
      break;
    }
  }
  return undefined;
}
