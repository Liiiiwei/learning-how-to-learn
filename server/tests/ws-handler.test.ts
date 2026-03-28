// server/tests/ws-handler.test.ts
import { describe, it, expect, vi, beforeEach } from 'vitest'
import { handleMessage } from '../src/ws-handler.js'
import { RoomManager } from '../src/room-manager.js'
import type { ClientMessage } from '../src/types.js'

describe('handleMessage', () => {
  let roomManager: RoomManager
  let send: ReturnType<typeof vi.fn>
  let broadcast: ReturnType<typeof vi.fn>
  let generateCard: ReturnType<typeof vi.fn>

  beforeEach(() => {
    roomManager = new RoomManager()
    send = vi.fn()
    broadcast = vi.fn()
    generateCard = vi.fn().mockResolvedValue({
      id: 'card-1',
      title: '測試',
      summary: '測試摘要',
      category: 'concept',
      timestamp: '14:32',
      createdAt: new Date().toISOString(),
    })
  })

  it('create-room：建立房間並回傳 roomId', async () => {
    const msg: ClientMessage = { type: 'create-room', roomName: 'React 入門' }
    await handleMessage(msg, 'conn-1', roomManager, send, broadcast, generateCard)
    expect(send).toHaveBeenCalledWith(
      expect.objectContaining({ type: 'room-created', roomName: 'React 入門' })
    )
  })

  it('join-room：加入房間並收到現有卡片', async () => {
    const room = roomManager.createRoom('Test')
    const msg: ClientMessage = { type: 'join-room', roomId: room.id }
    await handleMessage(msg, 'conn-1', roomManager, send, broadcast, generateCard)
    expect(send).toHaveBeenCalledWith(
      expect.objectContaining({ type: 'room-joined', roomId: room.id })
    )
  })

  it('join-room：房間不存在時回傳錯誤', async () => {
    const msg: ClientMessage = { type: 'join-room', roomId: 'nonexistent' }
    await handleMessage(msg, 'conn-1', roomManager, send, broadcast, generateCard)
    expect(send).toHaveBeenCalledWith(
      expect.objectContaining({ type: 'error' })
    )
  })

  it('generate-card：觸發卡片生成並廣播', async () => {
    const room = roomManager.createRoom('Test')
    roomManager.addConnection(room.id, 'conn-1')
    const msg: ClientMessage = {
      type: 'generate-card',
      roomId: room.id,
      transcript: '一些教學內容',
      category: 'concept',
    }
    await handleMessage(msg, 'conn-1', roomManager, send, broadcast, generateCard)
    expect(generateCard).toHaveBeenCalledWith('一些教學內容', 'concept')
    expect(broadcast).toHaveBeenCalledWith(
      room.id,
      expect.objectContaining({ type: 'card-added' })
    )
  })

  it('delete-card：刪除卡片並廣播', async () => {
    const room = roomManager.createRoom('Test')
    roomManager.addCard(room.id, {
      id: 'card-1',
      title: '測試',
      summary: '摘要',
      category: 'concept',
      timestamp: '14:32',
      createdAt: new Date().toISOString(),
    })
    const msg: ClientMessage = { type: 'delete-card', roomId: room.id, cardId: 'card-1' }
    await handleMessage(msg, 'conn-1', roomManager, send, broadcast, generateCard)
    expect(broadcast).toHaveBeenCalledWith(
      room.id,
      expect.objectContaining({ type: 'card-deleted', cardId: 'card-1' })
    )
    expect(roomManager.getRoom(room.id)!.cards).toHaveLength(0)
  })

  it('export-cards：匯出卡片', async () => {
    const room = roomManager.createRoom('Test')
    roomManager.addCard(room.id, {
      id: 'c1',
      title: '測試',
      summary: '摘要',
      category: 'concept',
      timestamp: '14:32',
      createdAt: new Date().toISOString(),
    })
    const msg: ClientMessage = { type: 'export-cards', roomId: room.id }
    await handleMessage(msg, 'conn-1', roomManager, send, broadcast, generateCard)
    expect(send).toHaveBeenCalledWith(
      expect.objectContaining({ type: 'export-result' })
    )
  })
})
