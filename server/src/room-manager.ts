import { v4 as uuidv4 } from 'uuid'
import { Card, DEFAULT_CATEGORIES } from './types.js'

export interface Room {
  id: string
  name: string
  cards: Card[]
  connections: Set<string>
}

export class RoomManager {
  private rooms = new Map<string, Room>()

  createRoom(name: string): Room {
    // 用名稱 slug 作為 ID，讓 URL 可直接對應（限制長度 100）
    const id = (name.trim().toLowerCase().replace(/\s+/g, '-') || uuidv4().slice(0, 8)).slice(0, 100)
    // 若房間已存在，直接回傳
    const existing = this.rooms.get(id)
    if (existing) return existing
    const room: Room = { id, name, cards: [], connections: new Set() }
    this.rooms.set(id, room)
    return room
  }

  getRoom(roomId: string): Room | undefined {
    return this.rooms.get(roomId)
  }

  addCard(roomId: string, card: Card): void {
    const room = this.rooms.get(roomId)
    if (room) {
      room.cards.push(card)
    }
  }

  deleteCard(roomId: string, cardId: string): void {
    const room = this.rooms.get(roomId)
    if (room) {
      room.cards = room.cards.filter((c) => c.id !== cardId)
    }
  }

  addConnection(roomId: string, connectionId: string): void {
    const room = this.rooms.get(roomId)
    if (room) {
      room.connections.add(connectionId)
    }
  }

  removeConnection(roomId: string, connectionId: string): void {
    const room = this.rooms.get(roomId)
    if (room) {
      room.connections.delete(connectionId)
    }
  }

  getOnlineCount(roomId: string): number {
    return this.rooms.get(roomId)?.connections.size ?? 0
  }

  exportAsMarkdown(roomId: string): string {
    const room = this.rooms.get(roomId)
    if (!room) return ''

    const lines: string[] = [`# ${room.name}`, '']

    for (const cat of DEFAULT_CATEGORIES) {
      const catCards = room.cards.filter((c) => c.category === cat.id)
      if (catCards.length === 0) continue
      lines.push(`## ${cat.icon} ${cat.label}`, '')
      for (const card of catCards) {
        lines.push(`- **${card.title}**（${card.timestamp}）：${card.summary}`)
      }
      lines.push('')
    }

    return lines.join('\n')
  }
}
