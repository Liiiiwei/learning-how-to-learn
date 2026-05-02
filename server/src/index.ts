import dotenv from "dotenv";
import { resolve, dirname } from "path";
import { fileURLToPath } from "url";

const __dirname = dirname(fileURLToPath(import.meta.url));
dotenv.config({ path: resolve(__dirname, "../../.env") });
import express from "express";
import { createServer } from "http";
import { WebSocketServer, WebSocket } from "ws";
import { v4 as uuidv4 } from "uuid";
import { RoomManager } from "./room-manager.js";
import { CardGenerator } from "./card-generator.js";
import { handleMessage } from "./ws-handler.js";
import type { ClientMessage, ServerMessage } from "./types.js";

const PORT = parseInt(process.env.PORT || "3099", 10);
const API_KEY = process.env.GEMINI_API_KEY;

if (!API_KEY) {
  console.error("錯誤：請設定 GEMINI_API_KEY 環境變數");
  process.exit(1);
}

const app = express();
const server = createServer(app);
const wss = new WebSocketServer({ server, path: "/ws" });

const roomManager = new RoomManager();
const cardGenerator = new CardGenerator(API_KEY);

const connectionRooms = new Map<string, string>();
const connectionWs = new Map<string, WebSocket>();

// 正式環境提供前端靜態檔案
const clientDist = resolve(__dirname, "../../client/dist");
app.use(express.static(clientDist));

app.get("/health", (_req, res) => {
  res.json({ status: "ok" });
});

wss.on("connection", (ws) => {
  const connectionId = uuidv4();
  connectionWs.set(connectionId, ws);

  const send = (msg: ServerMessage) => {
    if (ws.readyState === WebSocket.OPEN) {
      ws.send(JSON.stringify(msg));
    }
  };

  // 只發送給同房間的連線
  const broadcast = (roomId: string, msg: ServerMessage) => {
    const room = roomManager.getRoom(roomId);
    if (!room) return;
    const payload = JSON.stringify(msg);
    for (const connId of room.connections) {
      const client = connectionWs.get(connId);
      if (client && client.readyState === WebSocket.OPEN) {
        client.send(payload);
      }
    }
  };

  const generateCard = (transcript: string, category?: string) => {
    return cardGenerator.generate(transcript, category as any);
  };

  ws.on("message", async (data) => {
    try {
      const msg: ClientMessage = JSON.parse(data.toString());
      const roomId = await handleMessage(
        msg,
        connectionId,
        roomManager,
        send,
        broadcast,
        generateCard,
      );
      // handleMessage 回傳 roomId 時，追蹤連線所屬的房間
      if (roomId) {
        connectionRooms.set(connectionId, roomId);
      }
    } catch (error) {
      send({ type: "error", message: "訊息格式錯誤" });
    }
  });

  ws.on("close", () => {
    const roomId = connectionRooms.get(connectionId);
    if (roomId) {
      roomManager.removeConnection(roomId, connectionId);
      connectionRooms.delete(connectionId);
      // 通知同房間的其他成員
      const count = roomManager.getOnlineCount(roomId);
      const room = roomManager.getRoom(roomId);
      if (room) {
        const payload = JSON.stringify({ type: "online-count", count });
        for (const connId of room.connections) {
          const client = connectionWs.get(connId);
          if (client && client.readyState === WebSocket.OPEN) {
            client.send(payload);
          }
        }
      }
    }
    connectionWs.delete(connectionId);
  });
});

// SPA fallback — 所有非 API 路徑都導回 index.html
app.get("*", (_req, res) => {
  res.sendFile(resolve(clientDist, "index.html"));
});

server.listen(PORT, () => {
  console.log(`伺服器啟動：http://localhost:${PORT}`);
  console.log(`WebSocket：ws://localhost:${PORT}/ws`);
});
