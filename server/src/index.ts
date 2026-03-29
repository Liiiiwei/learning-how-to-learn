import dotenv from 'dotenv'
import { resolve, dirname } from 'path'
import { fileURLToPath } from 'url'

const __dirname = dirname(fileURLToPath(import.meta.url))
dotenv.config({ path: resolve(__dirname, '../../.env') })
import express from 'express'
import { createServer } from 'http'
import { WebSocketServer, WebSocket } from 'ws'
import { v4 as uuidv4 } from 'uuid'
import { RoomManager } from './room-manager.js'
import { CardGenerator } from './card-generator.js'
import { handleMessage } from './ws-handler.js'
import type { ClientMessage, ServerMessage } from './types.js'

const PORT = parseInt(process.env.PORT || '3099', 10)
const API_KEY = process.env.GEMINI_API_KEY

if (!API_KEY) {
  console.error('錯誤：請設定 GEMINI_API_KEY 環境變數')
  process.exit(1)
}

const app = express()
const server = createServer(app)
const wss = new WebSocketServer({ server, path: '/ws' })

const roomManager = new RoomManager()
const cardGenerator = new CardGenerator(API_KEY)

const connectionRooms = new Map<string, string>()

app.get('/health', (_req, res) => {
  res.json({ status: 'ok' })
})

wss.on('connection', (ws) => {
  const connectionId = uuidv4()

  const send = (msg: ServerMessage) => {
    if (ws.readyState === WebSocket.OPEN) {
      ws.send(JSON.stringify(msg))
    }
  }

  const broadcast = (roomId: string, msg: ServerMessage) => {
    const room = roomManager.getRoom(roomId)
    if (!room) return
    const payload = JSON.stringify(msg)
    wss.clients.forEach((client) => {
      if (client.readyState === WebSocket.OPEN) {
        client.send(payload)
      }
    })
  }

  const generateCard = (transcript: string, category?: string) => {
    return cardGenerator.generate(transcript, category as any)
  }

  ws.on('message', async (data) => {
    try {
      const msg: ClientMessage = JSON.parse(data.toString())
      if (msg.type === 'create-room' || msg.type === 'join-room') {
        if ('roomId' in msg) {
          connectionRooms.set(connectionId, msg.roomId)
        }
      }
      await handleMessage(msg, connectionId, roomManager, send, broadcast, generateCard)
    } catch (error) {
      send({ type: 'error', message: '訊息格式錯誤' })
    }
  })

  ws.on('close', () => {
    const roomId = connectionRooms.get(connectionId)
    if (roomId) {
      roomManager.removeConnection(roomId, connectionId)
      connectionRooms.delete(connectionId)
      const count = roomManager.getOnlineCount(roomId)
      const payload = JSON.stringify({ type: 'online-count', count })
      wss.clients.forEach((client) => {
        if (client.readyState === WebSocket.OPEN) {
          client.send(payload)
        }
      })
    }
  })
})

server.listen(PORT, () => {
  console.log(`伺服器啟動：http://localhost:${PORT}`)
  console.log(`WebSocket：ws://localhost:${PORT}/ws`)
})
