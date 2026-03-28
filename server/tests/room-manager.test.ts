import { describe, it, expect, beforeEach } from 'vitest'
import { RoomManager } from '../src/room-manager.js'

describe('RoomManager', () => {
  let manager: RoomManager

  beforeEach(() => {
    manager = new RoomManager()
  })

  it('建立房間並回傳 roomId', () => {
    const room = manager.createRoom('React 入門')
    expect(room.id).toBeDefined()
    expect(room.name).toBe('React 入門')
    expect(room.cards).toEqual([])
  })

  it('用 roomId 取得房間', () => {
    const room = manager.createRoom('React 入門')
    const found = manager.getRoom(room.id)
    expect(found).toBeDefined()
    expect(found!.name).toBe('React 入門')
  })

  it('取得不存在的房間回傳 undefined', () => {
    expect(manager.getRoom('nonexistent')).toBeUndefined()
  })

  it('新增卡片到房間', () => {
    const room = manager.createRoom('Test')
    const card = {
      id: 'card-1',
      title: '測試卡片',
      summary: '這是測試',
      category: 'concept' as const,
      timestamp: '14:32',
      createdAt: new Date().toISOString(),
    }
    manager.addCard(room.id, card)
    expect(manager.getRoom(room.id)!.cards).toHaveLength(1)
    expect(manager.getRoom(room.id)!.cards[0].title).toBe('測試卡片')
  })

  it('刪除卡片', () => {
    const room = manager.createRoom('Test')
    const card = {
      id: 'card-1',
      title: '測試卡片',
      summary: '這是測試',
      category: 'concept' as const,
      timestamp: '14:32',
      createdAt: new Date().toISOString(),
    }
    manager.addCard(room.id, card)
    manager.deleteCard(room.id, 'card-1')
    expect(manager.getRoom(room.id)!.cards).toHaveLength(0)
  })

  it('匯出卡片為 Markdown', () => {
    const room = manager.createRoom('React 入門')
    manager.addCard(room.id, {
      id: 'c1',
      title: 'Component',
      summary: 'UI 積木',
      category: 'concept',
      timestamp: '14:32',
      createdAt: new Date().toISOString(),
    })
    manager.addCard(room.id, {
      id: 'c2',
      title: '存檔快捷鍵',
      summary: 'Ctrl+S',
      category: 'tips',
      timestamp: '14:35',
      createdAt: new Date().toISOString(),
    })
    const md = manager.exportAsMarkdown(room.id)
    expect(md).toContain('# React 入門')
    expect(md).toContain('## 💡 概念')
    expect(md).toContain('**Component**')
    expect(md).toContain('## 🔧 Tips')
    expect(md).toContain('**存檔快捷鍵**')
  })

  it('追蹤連線數', () => {
    const room = manager.createRoom('Test')
    manager.addConnection(room.id, 'conn-1')
    manager.addConnection(room.id, 'conn-2')
    expect(manager.getOnlineCount(room.id)).toBe(2)
    manager.removeConnection(room.id, 'conn-1')
    expect(manager.getOnlineCount(room.id)).toBe(1)
  })
})
