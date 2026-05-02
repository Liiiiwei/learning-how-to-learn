import { v4 as uuidv4 } from "uuid";
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import { Card, DEFAULT_CATEGORIES } from "./types.js";

export interface Room {
  id: string;
  name: string;
  cards: Card[];
  connections: Set<string>;
}

// 持久化資料存放目錄
const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DATA_DIR = path.resolve(__dirname, "../../data");

export class RoomManager {
  private rooms = new Map<string, Room>();

  constructor() {
    if (!fs.existsSync(DATA_DIR)) {
      fs.mkdirSync(DATA_DIR, { recursive: true });
    }
  }

  private getFilePath(roomId: string): string {
    // 過濾掉路徑中不安全的字元
    const safe = roomId.replace(/[^a-z0-9\-_]/g, "_");
    return path.join(DATA_DIR, `${safe}.json`);
  }

  private saveToDisk(room: Room): void {
    const data = { id: room.id, name: room.name, cards: room.cards };
    fs.writeFileSync(
      this.getFilePath(room.id),
      JSON.stringify(data, null, 2),
      "utf-8",
    );
  }

  private loadFromDisk(roomId: string): Room | null {
    const filePath = this.getFilePath(roomId);
    if (!fs.existsSync(filePath)) return null;
    const raw = JSON.parse(fs.readFileSync(filePath, "utf-8"));
    return {
      id: raw.id,
      name: raw.name,
      cards: raw.cards || [],
      connections: new Set(),
    };
  }

  createRoom(name: string): Room {
    // 用名稱 slug 作為 ID，讓 URL 可直接對應（限制長度 100）
    const id = (
      name.trim().toLowerCase().replace(/\s+/g, "-") || uuidv4().slice(0, 8)
    ).slice(0, 100);
    // 若房間已在記憶體中，直接回傳
    const existing = this.rooms.get(id);
    if (existing) return existing;
    // 嘗試從磁碟載入
    const saved = this.loadFromDisk(id);
    if (saved) {
      this.rooms.set(id, saved);
      return saved;
    }
    const room: Room = { id, name, cards: [], connections: new Set() };
    this.rooms.set(id, room);
    this.saveToDisk(room);
    return room;
  }

  getRoom(roomId: string): Room | undefined {
    const cached = this.rooms.get(roomId);
    if (cached) return cached;
    const saved = this.loadFromDisk(roomId);
    if (saved) {
      this.rooms.set(roomId, saved);
      return saved;
    }
    return undefined;
  }

  addCard(roomId: string, card: Card): void {
    const room = this.rooms.get(roomId);
    if (room) {
      room.cards.push(card);
      this.saveToDisk(room);
    }
  }

  deleteCard(roomId: string, cardId: string): void {
    const room = this.rooms.get(roomId);
    if (room) {
      room.cards = room.cards.filter((c) => c.id !== cardId);
      this.saveToDisk(room);
    }
  }

  addConnection(roomId: string, connectionId: string): void {
    const room = this.rooms.get(roomId);
    if (room) {
      room.connections.add(connectionId);
    }
  }

  removeConnection(roomId: string, connectionId: string): void {
    const room = this.rooms.get(roomId);
    if (room) {
      room.connections.delete(connectionId);
    }
  }

  getOnlineCount(roomId: string): number {
    return this.rooms.get(roomId)?.connections.size ?? 0;
  }

  exportAsMarkdown(roomId: string): string {
    const room = this.rooms.get(roomId);
    if (!room) return "";

    const lines: string[] = [`# ${room.name}`, ""];

    for (const cat of DEFAULT_CATEGORIES) {
      const catCards = room.cards.filter((c) => c.category === cat.id);
      if (catCards.length === 0) continue;
      lines.push(`## ${cat.icon} ${cat.label}`, "");
      for (const card of catCards) {
        lines.push(`- **${card.title}**（${card.timestamp}）：${card.summary}`);
      }
      lines.push("");
    }

    return lines.join("\n");
  }
}
