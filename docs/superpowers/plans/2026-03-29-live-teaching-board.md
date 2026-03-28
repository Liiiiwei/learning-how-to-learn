# Live Teaching Board Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build a real-time teaching board web app where a teacher triggers AI-generated cards from speech, displayed as a vertical sidebar synced to all students via WebSocket.

**Architecture:** Monorepo with `client/` (React + TypeScript + Tailwind) and `server/` (Node.js + Express + ws). The teacher's browser runs Web Speech API, sends transcripts to the server on trigger, server calls Claude API to generate a structured card, then broadcasts it to all clients in the room.

**Tech Stack:** React 18, TypeScript, Tailwind CSS 3, Vite, Node.js, Express, ws, Anthropic SDK

---

## File Structure

```
live-teaching-board/
├── package.json                     # 根目錄 workspace 設定
├── .env.example                     # 環境變數範本
├── server/
│   ├── package.json
│   ├── tsconfig.json
│   ├── src/
│   │   ├── index.ts                 # Express + WebSocket 啟動入口
│   │   ├── room-manager.ts          # 房間管理（建立、加入、廣播）
│   │   ├── card-generator.ts        # Claude API 呼叫，生成結構化卡片
│   │   ├── ws-handler.ts            # WebSocket 訊息路由
│   │   └── types.ts                 # 共用型別定義
│   └── tests/
│       ├── room-manager.test.ts
│       ├── card-generator.test.ts
│       └── ws-handler.test.ts
├── client/
│   ├── package.json
│   ├── tsconfig.json
│   ├── vite.config.ts
│   ├── index.html
│   ├── src/
│   │   ├── main.tsx                 # React 進入點
│   │   ├── App.tsx                  # 路由（/room/:id、/control/:id）
│   │   ├── types.ts                 # 前端型別（與 server/types.ts 對應）
│   │   ├── hooks/
│   │   │   ├── useSpeechRecognition.ts   # Web Speech API 封裝
│   │   │   ├── useWebSocket.ts           # WebSocket 連線管理
│   │   │   └── useKeyboardShortcut.ts    # 快捷鍵偵測
│   │   ├── components/
│   │   │   ├── Board.tsx                 # 直式看板（學員 + 講師共用）
│   │   │   ├── Card.tsx                  # 單張卡片
│   │   │   ├── CategorySection.tsx       # 分類區塊（標籤 + 卡片列表）
│   │   │   ├── ControlPanel.tsx          # 講師控制面板
│   │   │   ├── TranscriptDisplay.tsx     # 即時逐字稿顯示
│   │   │   └── TriggerButtons.tsx        # 觸發按鈕群組
│   │   └── pages/
│   │       ├── BoardPage.tsx             # 學員看板頁面
│   │       └── ControlPage.tsx           # 講師控制面板頁面
│   └── tests/
│       ├── hooks/
│       │   └── useSpeechRecognition.test.ts
│       └── components/
│           ├── Board.test.tsx
│           └── Card.test.tsx
```

---

## Task 1: 專案初始化與 Monorepo 設定

**Files:**
- Create: `package.json`
- Create: `server/package.json`
- Create: `server/tsconfig.json`
- Create: `client/package.json`
- Create: `client/tsconfig.json`
- Create: `client/vite.config.ts`
- Create: `client/index.html`
- Create: `.env.example`
- Create: `.gitignore`

- [ ] **Step 1: 初始化根目錄 workspace**

```bash
cd "/Users/vincentsia/Desktop/vibe-coding playground/learning how to learn"
git init
```

```json
// package.json
{
  "name": "live-teaching-board",
  "private": true,
  "workspaces": ["server", "client"],
  "scripts": {
    "dev": "concurrently \"npm run dev -w server\" \"npm run dev -w client\"",
    "build": "npm run build -w server && npm run build -w client"
  },
  "devDependencies": {
    "concurrently": "^9.1.0"
  }
}
```

- [ ] **Step 2: 建立 server package**

```json
// server/package.json
{
  "name": "server",
  "private": true,
  "scripts": {
    "dev": "tsx watch src/index.ts",
    "build": "tsc",
    "test": "vitest run",
    "test:watch": "vitest"
  },
  "dependencies": {
    "@anthropic-ai/sdk": "^0.39.0",
    "express": "^4.21.0",
    "uuid": "^11.1.0",
    "ws": "^8.18.0"
  },
  "devDependencies": {
    "@types/express": "^5.0.0",
    "@types/uuid": "^10.0.0",
    "@types/ws": "^8.5.0",
    "tsx": "^4.19.0",
    "typescript": "^5.7.0",
    "vitest": "^3.0.0"
  }
}
```

```json
// server/tsconfig.json
{
  "compilerOptions": {
    "target": "ES2022",
    "module": "NodeNext",
    "moduleResolution": "NodeNext",
    "outDir": "dist",
    "rootDir": "src",
    "strict": true,
    "esModuleInterop": true,
    "skipLibCheck": true
  },
  "include": ["src"]
}
```

- [ ] **Step 3: 建立 client package**

```json
// client/package.json
{
  "name": "client",
  "private": true,
  "scripts": {
    "dev": "vite",
    "build": "tsc -b && vite build",
    "test": "vitest run",
    "test:watch": "vitest"
  },
  "dependencies": {
    "react": "^18.3.0",
    "react-dom": "^18.3.0",
    "react-router-dom": "^7.1.0"
  },
  "devDependencies": {
    "@testing-library/jest-dom": "^6.6.0",
    "@testing-library/react": "^16.1.0",
    "@types/react": "^18.3.0",
    "@types/react-dom": "^18.3.0",
    "@vitejs/plugin-react": "^4.3.0",
    "autoprefixer": "^10.4.0",
    "jsdom": "^25.0.0",
    "postcss": "^8.4.0",
    "tailwindcss": "^3.4.0",
    "typescript": "^5.7.0",
    "vite": "^6.0.0",
    "vitest": "^3.0.0"
  }
}
```

```typescript
// client/vite.config.ts
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  server: {
    proxy: {
      '/ws': {
        target: 'ws://localhost:3001',
        ws: true,
      },
    },
  },
})
```

```json
// client/tsconfig.json
{
  "compilerOptions": {
    "target": "ES2022",
    "module": "ESNext",
    "moduleResolution": "bundler",
    "jsx": "react-jsx",
    "strict": true,
    "esModuleInterop": true,
    "skipLibCheck": true,
    "outDir": "dist"
  },
  "include": ["src"]
}
```

```html
<!-- client/index.html -->
<!DOCTYPE html>
<html lang="zh-TW">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>即時教學看板</title>
  </head>
  <body>
    <div id="root"></div>
    <script type="module" src="/src/main.tsx"></script>
  </body>
</html>
```

- [ ] **Step 4: 建立環境變數範本與 .gitignore**

```bash
# .env.example
ANTHROPIC_API_KEY=your-api-key-here
PORT=3001
```

```gitignore
# .gitignore
node_modules/
dist/
.env
.superpowers/
```

- [ ] **Step 5: 安裝依賴並確認能啟動**

```bash
npm install
```

Expected: 所有依賴安裝成功，沒有 peer dependency 衝突

- [ ] **Step 6: 設定 Tailwind CSS**

```javascript
// client/tailwind.config.js
/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        concept: '#6366f1',
        example: '#f59e0b',
        tips: '#10b981',
        advanced: '#ef4444',
      },
    },
  },
  plugins: [],
}
```

```css
/* client/src/index.css */
@tailwind base;
@tailwind components;
@tailwind utilities;
```

```css
/* client/postcss.config.js */
export default {
  plugins: {
    tailwindcss: {},
    autoprefixer: {},
  },
}
```

- [ ] **Step 7: Commit**

```bash
git add -A
git commit -m "chore: 初始化 monorepo（server + client）"
```

---

## Task 2: 共用型別定義

**Files:**
- Create: `server/src/types.ts`
- Create: `client/src/types.ts`

- [ ] **Step 1: 建立 server 端型別**

```typescript
// server/src/types.ts
export type CategoryId = 'concept' | 'example' | 'tips' | 'advanced'

export interface Category {
  id: CategoryId
  label: string
  color: string
  icon: string
}

export const DEFAULT_CATEGORIES: Category[] = [
  { id: 'concept', label: '概念', color: '#6366f1', icon: '💡' },
  { id: 'example', label: '案例', color: '#f59e0b', icon: '📖' },
  { id: 'tips', label: 'Tips', color: '#10b981', icon: '🔧' },
  { id: 'advanced', label: '進階', color: '#ef4444', icon: '🚀' },
]

export interface Card {
  id: string
  title: string
  summary: string
  category: CategoryId
  timestamp: string
  createdAt: string
}

// WebSocket 訊息型別（客戶端 → 伺服器）
export type ClientMessage =
  | { type: 'create-room'; roomName: string }
  | { type: 'join-room'; roomId: string }
  | { type: 'generate-card'; roomId: string; transcript: string; category: CategoryId }
  | { type: 'delete-card'; roomId: string; cardId: string }
  | { type: 'export-cards'; roomId: string }

// WebSocket 訊息型別（伺服器 → 客戶端）
export type ServerMessage =
  | { type: 'room-created'; roomId: string; roomName: string }
  | { type: 'room-joined'; roomId: string; cards: Card[]; onlineCount: number }
  | { type: 'card-added'; card: Card }
  | { type: 'card-deleted'; cardId: string }
  | { type: 'card-generating'; category: CategoryId }
  | { type: 'online-count'; count: number }
  | { type: 'export-result'; cards: Card[]; markdown: string }
  | { type: 'error'; message: string }
```

- [ ] **Step 2: 建立 client 端型別（與 server 對應）**

```typescript
// client/src/types.ts
export type CategoryId = 'concept' | 'example' | 'tips' | 'advanced'

export interface Category {
  id: CategoryId
  label: string
  color: string
  icon: string
}

export const DEFAULT_CATEGORIES: Category[] = [
  { id: 'concept', label: '概念', color: '#6366f1', icon: '💡' },
  { id: 'example', label: '案例', color: '#f59e0b', icon: '📖' },
  { id: 'tips', label: 'Tips', color: '#10b981', icon: '🔧' },
  { id: 'advanced', label: '進階', color: '#ef4444', icon: '🚀' },
]

export interface Card {
  id: string
  title: string
  summary: string
  category: CategoryId
  timestamp: string
  createdAt: string
}

export type ClientMessage =
  | { type: 'create-room'; roomName: string }
  | { type: 'join-room'; roomId: string }
  | { type: 'generate-card'; roomId: string; transcript: string; category: CategoryId }
  | { type: 'delete-card'; roomId: string; cardId: string }
  | { type: 'export-cards'; roomId: string }

export type ServerMessage =
  | { type: 'room-created'; roomId: string; roomName: string }
  | { type: 'room-joined'; roomId: string; cards: Card[]; onlineCount: number }
  | { type: 'card-added'; card: Card }
  | { type: 'card-deleted'; cardId: string }
  | { type: 'card-generating'; category: CategoryId }
  | { type: 'online-count'; count: number }
  | { type: 'export-result'; cards: Card[]; markdown: string }
  | { type: 'error'; message: string }
```

- [ ] **Step 3: Commit**

```bash
git add server/src/types.ts client/src/types.ts
git commit -m "feat: 定義共用型別（Card、Category、WebSocket 訊息）"
```

---

## Task 3: 房間管理（Room Manager）

**Files:**
- Create: `server/src/room-manager.ts`
- Create: `server/tests/room-manager.test.ts`

- [ ] **Step 1: 寫 room-manager 的測試**

```typescript
// server/tests/room-manager.test.ts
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
```

- [ ] **Step 2: 執行測試確認失敗**

```bash
cd server && npx vitest run tests/room-manager.test.ts
```

Expected: FAIL — `Cannot find module '../src/room-manager.js'`

- [ ] **Step 3: 實作 room-manager**

```typescript
// server/src/room-manager.ts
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
    const id = uuidv4().slice(0, 8)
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
```

- [ ] **Step 4: 執行測試確認通過**

```bash
npx vitest run tests/room-manager.test.ts
```

Expected: 所有 7 個測試 PASS

- [ ] **Step 5: Commit**

```bash
git add server/src/room-manager.ts server/tests/room-manager.test.ts
git commit -m "feat: 實作房間管理（建立、加入、卡片 CRUD、匯出）"
```

---

## Task 4: Claude API 卡片生成

**Files:**
- Create: `server/src/card-generator.ts`
- Create: `server/tests/card-generator.test.ts`

- [ ] **Step 1: 寫 card-generator 的測試**

```typescript
// server/tests/card-generator.test.ts
import { describe, it, expect, vi, beforeEach } from 'vitest'
import { CardGenerator, buildPrompt } from '../src/card-generator.js'
import type { CategoryId } from '../src/types.js'

describe('buildPrompt', () => {
  it('包含逐字稿和指定分類', () => {
    const prompt = buildPrompt('React 用 component 組成 UI', 'concept')
    expect(prompt).toContain('React 用 component 組成 UI')
    expect(prompt).toContain('concept')
  })

  it('沒有指定分類時要求 AI 自動判斷', () => {
    const prompt = buildPrompt('一些教學內容', undefined)
    expect(prompt).toContain('自動判斷')
  })
})

describe('CardGenerator', () => {
  it('解析 Claude API 回傳的 JSON 為 Card 結構', () => {
    const generator = new CardGenerator('fake-key')

    const parsed = generator.parseResponse(
      '{"title":"Component 是什麼","summary":"可重複使用的 UI 積木","category":"concept"}'
    )

    expect(parsed.title).toBe('Component 是什麼')
    expect(parsed.summary).toBe('可重複使用的 UI 積木')
    expect(parsed.category).toBe('concept')
  })

  it('回傳的 JSON 被其他文字包圍時仍能解析', () => {
    const generator = new CardGenerator('fake-key')

    const parsed = generator.parseResponse(
      '以下是卡片：\n```json\n{"title":"Test","summary":"摘要","category":"tips"}\n```'
    )

    expect(parsed.title).toBe('Test')
    expect(parsed.category).toBe('tips')
  })

  it('無法解析時拋出錯誤', () => {
    const generator = new CardGenerator('fake-key')

    expect(() => generator.parseResponse('這不是 JSON')).toThrow()
  })
})
```

- [ ] **Step 2: 執行測試確認失敗**

```bash
npx vitest run tests/card-generator.test.ts
```

Expected: FAIL — `Cannot find module '../src/card-generator.js'`

- [ ] **Step 3: 實作 card-generator**

```typescript
// server/src/card-generator.ts
import Anthropic from '@anthropic-ai/sdk'
import { v4 as uuidv4 } from 'uuid'
import type { Card, CategoryId } from './types.js'

export function buildPrompt(transcript: string, category?: CategoryId): string {
  const categoryInstruction = category
    ? `分類為：${category}`
    : `請根據內容自動判斷最適合的分類（concept、example、tips、advanced 擇一）`

  return `你是一個教學助手。根據以下講師的口述逐字稿，提取一個核心重點，生成一張教學卡片。

規則：
- title：≤ 15 字，精簡扼要
- summary：≤ 50 字，用學員能理解的方式描述
- ${categoryInstruction}

逐字稿：
${transcript}

回傳格式（純 JSON，不要其他文字）：
{"title": "...", "summary": "...", "category": "concept|example|tips|advanced"}`
}

interface ParsedCard {
  title: string
  summary: string
  category: CategoryId
}

export class CardGenerator {
  private client: Anthropic

  constructor(apiKey: string) {
    this.client = new Anthropic({ apiKey })
  }

  async generate(transcript: string, category?: CategoryId): Promise<Card> {
    const response = await this.client.messages.create({
      model: 'claude-sonnet-4-20250514',
      max_tokens: 200,
      messages: [{ role: 'user', content: buildPrompt(transcript, category) }],
    })

    const text = response.content[0].type === 'text' ? response.content[0].text : ''
    const parsed = this.parseResponse(text)

    const now = new Date()
    return {
      id: uuidv4(),
      title: parsed.title,
      summary: parsed.summary,
      category: parsed.category,
      timestamp: `${now.getHours().toString().padStart(2, '0')}:${now.getMinutes().toString().padStart(2, '0')}`,
      createdAt: now.toISOString(),
    }
  }

  parseResponse(text: string): ParsedCard {
    // 嘗試從文字中提取 JSON
    const jsonMatch = text.match(/\{[\s\S]*?"title"[\s\S]*?"summary"[\s\S]*?"category"[\s\S]*?\}/)
    if (!jsonMatch) {
      throw new Error(`無法從 AI 回應中解析 JSON：${text}`)
    }

    const parsed = JSON.parse(jsonMatch[0])

    if (!parsed.title || !parsed.summary || !parsed.category) {
      throw new Error('AI 回應缺少必要欄位')
    }

    return {
      title: parsed.title,
      summary: parsed.summary,
      category: parsed.category as CategoryId,
    }
  }
}
```

- [ ] **Step 4: 執行測試確認通過**

```bash
npx vitest run tests/card-generator.test.ts
```

Expected: 所有 5 個測試 PASS

- [ ] **Step 5: Commit**

```bash
git add server/src/card-generator.ts server/tests/card-generator.test.ts
git commit -m "feat: 實作 Claude API 卡片生成（prompt + 解析）"
```

---

## Task 5: WebSocket 訊息處理與伺服器啟動

**Files:**
- Create: `server/src/ws-handler.ts`
- Create: `server/src/index.ts`
- Create: `server/tests/ws-handler.test.ts`

- [ ] **Step 1: 寫 ws-handler 的測試**

```typescript
// server/tests/ws-handler.test.ts
import { describe, it, expect, vi, beforeEach } from 'vitest'
import { handleMessage } from '../src/ws-handler.js'
import { RoomManager } from '../src/room-manager.js'
import type { ClientMessage } from '../src/types.js'

describe('handleMessage', () => {
  let roomManager: RoomManager
  let send: ReturnType<typeof vi.fn>
  let broadcast: ReturnType<typeof vi.fn>
  // 用 mock 的 generateCard 取代真正的 API 呼叫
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
```

- [ ] **Step 2: 執行測試確認失敗**

```bash
npx vitest run tests/ws-handler.test.ts
```

Expected: FAIL — `Cannot find module '../src/ws-handler.js'`

- [ ] **Step 3: 實作 ws-handler**

```typescript
// server/src/ws-handler.ts
import type { Card, CategoryId, ClientMessage, ServerMessage } from './types.js'
import type { RoomManager } from './room-manager.js'

type SendFn = (msg: ServerMessage) => void
type BroadcastFn = (roomId: string, msg: ServerMessage) => void
type GenerateCardFn = (transcript: string, category?: CategoryId) => Promise<Card>

export async function handleMessage(
  msg: ClientMessage,
  connectionId: string,
  roomManager: RoomManager,
  send: SendFn,
  broadcast: BroadcastFn,
  generateCard: GenerateCardFn
): Promise<void> {
  switch (msg.type) {
    case 'create-room': {
      const room = roomManager.createRoom(msg.roomName)
      roomManager.addConnection(room.id, connectionId)
      send({ type: 'room-created', roomId: room.id, roomName: room.name })
      break
    }

    case 'join-room': {
      const room = roomManager.getRoom(msg.roomId)
      if (!room) {
        send({ type: 'error', message: `房間 ${msg.roomId} 不存在` })
        return
      }
      roomManager.addConnection(msg.roomId, connectionId)
      send({
        type: 'room-joined',
        roomId: room.id,
        cards: room.cards,
        onlineCount: roomManager.getOnlineCount(msg.roomId),
      })
      broadcast(msg.roomId, {
        type: 'online-count',
        count: roomManager.getOnlineCount(msg.roomId),
      })
      break
    }

    case 'generate-card': {
      // 先廣播「生成中」狀態
      broadcast(msg.roomId, { type: 'card-generating', category: msg.category })

      try {
        const card = await generateCard(msg.transcript, msg.category)
        roomManager.addCard(msg.roomId, card)
        broadcast(msg.roomId, { type: 'card-added', card })
      } catch (error) {
        send({
          type: 'error',
          message: `卡片生成失敗：${error instanceof Error ? error.message : '未知錯誤'}`,
        })
      }
      break
    }

    case 'delete-card': {
      roomManager.deleteCard(msg.roomId, msg.cardId)
      broadcast(msg.roomId, { type: 'card-deleted', cardId: msg.cardId })
      break
    }

    case 'export-cards': {
      const room = roomManager.getRoom(msg.roomId)
      if (!room) {
        send({ type: 'error', message: `房間 ${msg.roomId} 不存在` })
        return
      }
      send({
        type: 'export-result',
        cards: room.cards,
        markdown: roomManager.exportAsMarkdown(msg.roomId),
      })
      break
    }
  }
}
```

- [ ] **Step 4: 執行測試確認通過**

```bash
npx vitest run tests/ws-handler.test.ts
```

Expected: 所有 6 個測試 PASS

- [ ] **Step 5: 實作伺服器入口**

```typescript
// server/src/index.ts
import express from 'express'
import { createServer } from 'http'
import { WebSocketServer, WebSocket } from 'ws'
import { v4 as uuidv4 } from 'uuid'
import { RoomManager } from './room-manager.js'
import { CardGenerator } from './card-generator.js'
import { handleMessage } from './ws-handler.js'
import type { ClientMessage, ServerMessage } from './types.js'

const PORT = parseInt(process.env.PORT || '3001', 10)
const API_KEY = process.env.ANTHROPIC_API_KEY

if (!API_KEY) {
  console.error('錯誤：請設定 ANTHROPIC_API_KEY 環境變數')
  process.exit(1)
}

const app = express()
const server = createServer(app)
const wss = new WebSocketServer({ server, path: '/ws' })

const roomManager = new RoomManager()
const cardGenerator = new CardGenerator(API_KEY)

// 追蹤每個 WebSocket 連線所在的房間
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
        // 只廣播給同房間的連線（簡化版：廣播給所有人，client 端自行過濾）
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

      // 追蹤連線所在房間
      if (msg.type === 'create-room' || msg.type === 'join-room') {
        if ('roomId' in msg) {
          connectionRooms.set(connectionId, msg.roomId)
        }
      }

      await handleMessage(msg, connectionId, roomManager, send, broadcast, generateCard)

      // create-room 後也追蹤
      if (msg.type === 'create-room') {
        // 從 send 的歷史中取得 roomId（已透過 handleMessage 處理）
      }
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
```

- [ ] **Step 6: 建立 .env 並測試伺服器啟動**

```bash
cp .env.example .env
# 手動填入 ANTHROPIC_API_KEY
npm run dev -w server
```

Expected: 看到「伺服器啟動：http://localhost:3001」

- [ ] **Step 7: Commit**

```bash
git add server/src/ws-handler.ts server/src/index.ts server/tests/ws-handler.test.ts
git commit -m "feat: 實作 WebSocket 訊息處理與伺服器入口"
```

---

## Task 6: 前端 — React 進入點與路由

**Files:**
- Create: `client/src/main.tsx`
- Create: `client/src/App.tsx`
- Create: `client/src/index.css`

- [ ] **Step 1: 建立 React 進入點**

```tsx
// client/src/main.tsx
import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import App from './App'
import './index.css'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <BrowserRouter>
      <App />
    </BrowserRouter>
  </StrictMode>
)
```

- [ ] **Step 2: 建立路由**

```tsx
// client/src/App.tsx
import { Routes, Route } from 'react-router-dom'
import BoardPage from './pages/BoardPage'
import ControlPage from './pages/ControlPage'

export default function App() {
  return (
    <Routes>
      <Route path="/room/:roomId" element={<BoardPage />} />
      <Route path="/control/:roomId" element={<ControlPage />} />
      <Route
        path="/"
        element={
          <div className="flex items-center justify-center min-h-screen bg-slate-900 text-slate-200">
            <div className="text-center">
              <h1 className="text-2xl font-bold mb-4">即時教學看板</h1>
              <p className="text-slate-400">請從控制面板建立房間</p>
            </div>
          </div>
        }
      />
    </Routes>
  )
}
```

- [ ] **Step 3: 建立空的頁面佔位**

```tsx
// client/src/pages/BoardPage.tsx
import { useParams } from 'react-router-dom'

export default function BoardPage() {
  const { roomId } = useParams<{ roomId: string }>()
  return (
    <div className="min-h-screen bg-slate-900 text-slate-200 p-4">
      <p>看板頁面 — 房間：{roomId}</p>
    </div>
  )
}
```

```tsx
// client/src/pages/ControlPage.tsx
import { useParams } from 'react-router-dom'

export default function ControlPage() {
  const { roomId } = useParams<{ roomId: string }>()
  return (
    <div className="min-h-screen bg-slate-900 text-slate-200 p-4">
      <p>控制面板 — 房間：{roomId}</p>
    </div>
  )
}
```

- [ ] **Step 4: 啟動 client 確認頁面能載入**

```bash
npm run dev -w client
```

Expected: 瀏覽器打開 `http://localhost:5173`，看到「即時教學看板」

- [ ] **Step 5: Commit**

```bash
git add client/src/main.tsx client/src/App.tsx client/src/index.css client/src/pages/BoardPage.tsx client/src/pages/ControlPage.tsx client/tailwind.config.js client/postcss.config.js
git commit -m "feat: 建立前端路由（首頁、看板頁、控制面板頁）"
```

---

## Task 7: 前端 — WebSocket Hook

**Files:**
- Create: `client/src/hooks/useWebSocket.ts`

- [ ] **Step 1: 實作 useWebSocket hook**

```typescript
// client/src/hooks/useWebSocket.ts
import { useEffect, useRef, useState, useCallback } from 'react'
import type { ClientMessage, ServerMessage } from '../types'

interface UseWebSocketOptions {
  onMessage: (msg: ServerMessage) => void
}

export function useWebSocket({ onMessage }: UseWebSocketOptions) {
  const wsRef = useRef<WebSocket | null>(null)
  const [isConnected, setIsConnected] = useState(false)
  const onMessageRef = useRef(onMessage)
  onMessageRef.current = onMessage

  useEffect(() => {
    const protocol = window.location.protocol === 'https:' ? 'wss:' : 'ws:'
    const wsUrl = `${protocol}//${window.location.host}/ws`
    const ws = new WebSocket(wsUrl)

    ws.onopen = () => setIsConnected(true)
    ws.onclose = () => setIsConnected(false)
    ws.onerror = () => setIsConnected(false)

    ws.onmessage = (event) => {
      try {
        const msg: ServerMessage = JSON.parse(event.data)
        onMessageRef.current(msg)
      } catch {
        // 忽略無法解析的訊息
      }
    }

    wsRef.current = ws

    return () => {
      ws.close()
    }
  }, [])

  const send = useCallback((msg: ClientMessage) => {
    if (wsRef.current?.readyState === WebSocket.OPEN) {
      wsRef.current.send(JSON.stringify(msg))
    }
  }, [])

  return { send, isConnected }
}
```

- [ ] **Step 2: Commit**

```bash
git add client/src/hooks/useWebSocket.ts
git commit -m "feat: 實作 useWebSocket hook（連線管理 + 訊息收發）"
```

---

## Task 8: 前端 — 語音辨識 Hook

**Files:**
- Create: `client/src/hooks/useSpeechRecognition.ts`
- Create: `client/tests/hooks/useSpeechRecognition.test.ts`

- [ ] **Step 1: 寫測試**

```typescript
// client/tests/hooks/useSpeechRecognition.test.ts
import { describe, it, expect, vi, beforeEach } from 'vitest'
import { getTranscriptBuffer } from '../../src/hooks/useSpeechRecognition'

describe('getTranscriptBuffer', () => {
  it('回傳最近 60 秒內的逐字稿', () => {
    const now = Date.now()
    const entries = [
      { text: '舊的內容', timestamp: now - 70000 }, // 70 秒前，超過 60 秒
      { text: '新的內容', timestamp: now - 30000 }, // 30 秒前
      { text: '最新內容', timestamp: now - 5000 },  // 5 秒前
    ]
    const result = getTranscriptBuffer(entries, 60000)
    expect(result).toBe('新的內容 最新內容')
    expect(result).not.toContain('舊的內容')
  })

  it('空陣列回傳空字串', () => {
    expect(getTranscriptBuffer([], 60000)).toBe('')
  })
})
```

- [ ] **Step 2: 執行測試確認失敗**

```bash
cd client && npx vitest run tests/hooks/useSpeechRecognition.test.ts
```

Expected: FAIL

- [ ] **Step 3: 實作 useSpeechRecognition hook**

```typescript
// client/src/hooks/useSpeechRecognition.ts
import { useState, useRef, useCallback, useEffect } from 'react'

interface TranscriptEntry {
  text: string
  timestamp: number
}

const BUFFER_DURATION = 60000 // 60 秒

export function getTranscriptBuffer(entries: TranscriptEntry[], duration: number): string {
  const cutoff = Date.now() - duration
  return entries
    .filter((e) => e.timestamp >= cutoff)
    .map((e) => e.text)
    .join(' ')
}

export function useSpeechRecognition() {
  const [isListening, setIsListening] = useState(false)
  const [currentText, setCurrentText] = useState('')
  const entriesRef = useRef<TranscriptEntry[]>([])
  const recognitionRef = useRef<SpeechRecognition | null>(null)

  const startListening = useCallback(() => {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition
    if (!SpeechRecognition) {
      console.error('此瀏覽器不支援 Web Speech API')
      return
    }

    const recognition = new SpeechRecognition()
    recognition.continuous = true
    recognition.interimResults = true
    recognition.lang = 'zh-TW'

    recognition.onresult = (event) => {
      let interim = ''
      for (let i = event.resultIndex; i < event.results.length; i++) {
        const result = event.results[i]
        if (result.isFinal) {
          const text = result[0].transcript.trim()
          if (text) {
            entriesRef.current.push({ text, timestamp: Date.now() })
            // 清理超過 60 秒的舊資料
            const cutoff = Date.now() - BUFFER_DURATION
            entriesRef.current = entriesRef.current.filter((e) => e.timestamp >= cutoff)
          }
        } else {
          interim += result[0].transcript
        }
      }
      setCurrentText(interim)
    }

    recognition.onerror = (event) => {
      console.error('語音辨識錯誤：', event.error)
      if (event.error !== 'no-speech') {
        setIsListening(false)
      }
    }

    recognition.onend = () => {
      // 自動重啟（Web Speech API 會自動停止）
      if (recognitionRef.current) {
        try {
          recognition.start()
        } catch {
          // 忽略重複啟動的錯誤
        }
      }
    }

    recognition.start()
    recognitionRef.current = recognition
    setIsListening(true)
  }, [])

  const stopListening = useCallback(() => {
    if (recognitionRef.current) {
      recognitionRef.current.onend = null // 防止自動重啟
      recognitionRef.current.stop()
      recognitionRef.current = null
      setIsListening(false)
    }
  }, [])

  const getBufferedTranscript = useCallback(() => {
    return getTranscriptBuffer(entriesRef.current, BUFFER_DURATION)
  }, [])

  useEffect(() => {
    return () => {
      if (recognitionRef.current) {
        recognitionRef.current.onend = null
        recognitionRef.current.stop()
      }
    }
  }, [])

  return {
    isListening,
    currentText,
    startListening,
    stopListening,
    getBufferedTranscript,
  }
}
```

- [ ] **Step 4: 執行測試確認通過**

```bash
npx vitest run tests/hooks/useSpeechRecognition.test.ts
```

Expected: 所有 2 個測試 PASS

- [ ] **Step 5: Commit**

```bash
git add client/src/hooks/useSpeechRecognition.ts client/tests/hooks/useSpeechRecognition.test.ts
git commit -m "feat: 實作語音辨識 hook（Web Speech API + 60 秒緩衝區）"
```

---

## Task 9: 前端 — 快捷鍵 Hook

**Files:**
- Create: `client/src/hooks/useKeyboardShortcut.ts`

- [ ] **Step 1: 實作 useKeyboardShortcut**

```typescript
// client/src/hooks/useKeyboardShortcut.ts
import { useEffect, useRef } from 'react'
import type { CategoryId } from '../types'

const SHORTCUT_MAP: Record<string, CategoryId> = {
  '1': 'concept',
  '2': 'example',
  '3': 'tips',
  '4': 'advanced',
}

export function useKeyboardShortcut(onTrigger: (category: CategoryId) => void) {
  const onTriggerRef = useRef(onTrigger)
  onTriggerRef.current = onTrigger

  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      // ⌘+數字（Mac）或 Ctrl+數字（Windows/Linux）
      if (!(e.metaKey || e.ctrlKey)) return

      const category = SHORTCUT_MAP[e.key]
      if (category) {
        e.preventDefault()
        onTriggerRef.current(category)
      }
    }

    window.addEventListener('keydown', handler)
    return () => window.removeEventListener('keydown', handler)
  }, [])
}
```

- [ ] **Step 2: Commit**

```bash
git add client/src/hooks/useKeyboardShortcut.ts
git commit -m "feat: 實作快捷鍵 hook（⌘1~4 觸發分類）"
```

---

## Task 10: 前端 — 看板元件（Board + Card + CategorySection）

**Files:**
- Create: `client/src/components/Card.tsx`
- Create: `client/src/components/CategorySection.tsx`
- Create: `client/src/components/Board.tsx`
- Create: `client/tests/components/Card.test.tsx`
- Create: `client/tests/components/Board.test.tsx`

- [ ] **Step 1: 寫 Card 元件的測試**

```tsx
// client/tests/components/Card.test.tsx
import { describe, it, expect } from 'vitest'
import { render, screen } from '@testing-library/react'
import Card from '../../src/components/Card'

describe('Card', () => {
  const mockCard = {
    id: 'card-1',
    title: 'Component 是什麼',
    summary: '可重複使用的 UI 積木',
    category: 'concept' as const,
    timestamp: '14:32',
    createdAt: new Date().toISOString(),
  }

  it('顯示標題和摘要', () => {
    render(<Card card={mockCard} />)
    expect(screen.getByText('Component 是什麼')).toBeDefined()
    expect(screen.getByText('可重複使用的 UI 積木')).toBeDefined()
  })

  it('顯示時間戳', () => {
    render(<Card card={mockCard} />)
    expect(screen.getByText('14:32')).toBeDefined()
  })
})
```

- [ ] **Step 2: 執行測試確認失敗**

```bash
npx vitest run tests/components/Card.test.tsx
```

Expected: FAIL

- [ ] **Step 3: 實作 Card 元件**

```tsx
// client/src/components/Card.tsx
import type { Card as CardType, CategoryId } from '../types'

const BORDER_COLORS: Record<CategoryId, string> = {
  concept: 'border-l-concept',
  example: 'border-l-example',
  tips: 'border-l-tips',
  advanced: 'border-l-advanced',
}

interface CardProps {
  card: CardType
  onDelete?: (cardId: string) => void
}

export default function Card({ card, onDelete }: CardProps) {
  return (
    <div
      className={`bg-slate-800 rounded-md p-3 mb-2 border-l-[3px] ${BORDER_COLORS[card.category]} animate-fade-in`}
    >
      <div className="font-bold text-sm mb-1">{card.title}</div>
      <div className="text-xs text-slate-400 leading-relaxed">{card.summary}</div>
      <div className="flex justify-between items-center mt-2">
        <span className="text-[10px] text-slate-500">{card.timestamp}</span>
        {onDelete && (
          <button
            onClick={() => onDelete(card.id)}
            className="text-[10px] text-slate-500 hover:text-red-400 transition-colors"
          >
            刪除
          </button>
        )}
      </div>
    </div>
  )
}
```

- [ ] **Step 4: 執行測試確認通過**

```bash
npx vitest run tests/components/Card.test.tsx
```

Expected: 所有 2 個測試 PASS

- [ ] **Step 5: 實作 CategorySection 元件**

```tsx
// client/src/components/CategorySection.tsx
import type { Card as CardType, Category } from '../types'
import Card from './Card'

interface CategorySectionProps {
  category: Category
  cards: CardType[]
  onDeleteCard?: (cardId: string) => void
}

export default function CategorySection({ category, cards, onDeleteCard }: CategorySectionProps) {
  return (
    <div className="mb-3">
      <div className="flex items-center gap-1.5 mb-1.5 py-1">
        <div
          className="w-2.5 h-2.5 rounded-sm"
          style={{ backgroundColor: category.color }}
        />
        <span
          className="text-[11px] font-bold uppercase tracking-wide"
          style={{ color: category.color }}
        >
          {category.label}
        </span>
        <div className="flex-1 h-px bg-slate-700" />
        <span className="text-[10px] text-slate-500">{cards.length}</span>
      </div>

      {cards.length === 0 ? (
        <div className="text-center py-3 text-slate-600 text-xs">尚無卡片</div>
      ) : (
        cards.map((card) => (
          <Card key={card.id} card={card} onDelete={onDeleteCard} />
        ))
      )}
    </div>
  )
}
```

- [ ] **Step 6: 實作 Board 元件並寫測試**

```tsx
// client/src/components/Board.tsx
import type { Card as CardType } from '../types'
import { DEFAULT_CATEGORIES } from '../types'
import CategorySection from './CategorySection'

interface BoardProps {
  roomName?: string
  cards: CardType[]
  onlineCount: number
  onDeleteCard?: (cardId: string) => void
}

export default function Board({ roomName, cards, onlineCount, onDeleteCard }: BoardProps) {
  return (
    <div className="w-[300px] min-h-screen bg-slate-900 text-slate-200 flex flex-col">
      {/* 標題列 */}
      <div className="flex justify-between items-center px-3 py-2.5 bg-slate-800 border-b border-slate-700">
        <span className="font-bold text-sm">📋 {roomName || '教學看板'}</span>
        <span className="text-xs text-slate-500">👥 {onlineCount}</span>
      </div>

      {/* 卡片列表 */}
      <div className="flex-1 overflow-y-auto p-2">
        {DEFAULT_CATEGORIES.map((cat) => (
          <CategorySection
            key={cat.id}
            category={cat}
            cards={cards.filter((c) => c.category === cat.id)}
            onDeleteCard={onDeleteCard}
          />
        ))}
      </div>
    </div>
  )
}
```

```tsx
// client/tests/components/Board.test.tsx
import { describe, it, expect } from 'vitest'
import { render, screen } from '@testing-library/react'
import Board from '../../src/components/Board'
import type { Card } from '../../src/types'

describe('Board', () => {
  it('顯示房間名稱和在線人數', () => {
    render(<Board roomName="React 入門" cards={[]} onlineCount={5} />)
    expect(screen.getByText('📋 React 入門')).toBeDefined()
    expect(screen.getByText('👥 5')).toBeDefined()
  })

  it('顯示所有四個分類', () => {
    render(<Board cards={[]} onlineCount={0} />)
    expect(screen.getByText('概念')).toBeDefined()
    expect(screen.getByText('案例')).toBeDefined()
    expect(screen.getByText('Tips')).toBeDefined()
    expect(screen.getByText('進階')).toBeDefined()
  })

  it('卡片顯示在正確的分類下', () => {
    const cards: Card[] = [
      {
        id: 'c1',
        title: '什麼是 Props',
        summary: '傳遞資料的方式',
        category: 'concept',
        timestamp: '14:32',
        createdAt: new Date().toISOString(),
      },
    ]
    render(<Board cards={cards} onlineCount={1} />)
    expect(screen.getByText('什麼是 Props')).toBeDefined()
  })
})
```

- [ ] **Step 7: 執行測試確認通過**

```bash
npx vitest run tests/components/
```

Expected: 所有測試 PASS

- [ ] **Step 8: 加入淡入動畫到 Tailwind**

在 `client/tailwind.config.js` 的 `extend` 中加入：

```javascript
// 加到 theme.extend 中
keyframes: {
  'fade-in': {
    '0%': { opacity: '0', transform: 'translateY(-8px)' },
    '100%': { opacity: '1', transform: 'translateY(0)' },
  },
},
animation: {
  'fade-in': 'fade-in 0.3s ease-out',
},
```

- [ ] **Step 9: Commit**

```bash
git add client/src/components/ client/tests/components/ client/tailwind.config.js
git commit -m "feat: 實作看板元件（Board + Card + CategorySection + 淡入動畫）"
```

---

## Task 11: 前端 — 控制面板元件

**Files:**
- Create: `client/src/components/TranscriptDisplay.tsx`
- Create: `client/src/components/TriggerButtons.tsx`
- Create: `client/src/components/ControlPanel.tsx`

- [ ] **Step 1: 實作 TranscriptDisplay**

```tsx
// client/src/components/TranscriptDisplay.tsx
import { useEffect, useRef } from 'react'

interface TranscriptDisplayProps {
  text: string
}

export default function TranscriptDisplay({ text }: TranscriptDisplayProps) {
  const containerRef = useRef<HTMLDivElement>(null)

  // 自動捲到底部
  useEffect(() => {
    if (containerRef.current) {
      containerRef.current.scrollTop = containerRef.current.scrollHeight
    }
  }, [text])

  return (
    <div>
      <div className="text-[10px] uppercase text-slate-500 mb-1.5 tracking-wider">
        🎤 即時逐字稿
      </div>
      <div
        ref={containerRef}
        className="bg-slate-900 border border-slate-700 rounded-md p-2.5 h-[70px] overflow-y-auto text-xs text-slate-400 leading-relaxed"
      >
        {text || <span className="text-slate-600">等待語音輸入...</span>}
      </div>
    </div>
  )
}
```

- [ ] **Step 2: 實作 TriggerButtons**

```tsx
// client/src/components/TriggerButtons.tsx
import { DEFAULT_CATEGORIES, type CategoryId } from '../types'

interface TriggerButtonsProps {
  onTrigger: (category: CategoryId) => void
  isGenerating: boolean
}

const SHORTCUT_LABELS: Record<CategoryId, string> = {
  concept: '⌘1',
  example: '⌘2',
  tips: '⌘3',
  advanced: '⌘4',
}

export default function TriggerButtons({ onTrigger, isGenerating }: TriggerButtonsProps) {
  return (
    <div>
      <div className="text-[10px] uppercase text-slate-500 mb-1.5 tracking-wider">
        生成卡片
      </div>
      <div className="grid grid-cols-4 gap-1.5">
        {DEFAULT_CATEGORIES.map((cat) => (
          <button
            key={cat.id}
            onClick={() => onTrigger(cat.id)}
            disabled={isGenerating}
            className="flex flex-col items-center gap-0.5 py-2 rounded-md text-white text-xs transition-opacity disabled:opacity-50"
            style={{ backgroundColor: cat.color }}
          >
            <span>
              {cat.icon} {cat.label}
            </span>
            <span className="text-[9px] opacity-70">{SHORTCUT_LABELS[cat.id]}</span>
          </button>
        ))}
      </div>
    </div>
  )
}
```

- [ ] **Step 3: 實作 ControlPanel**

```tsx
// client/src/components/ControlPanel.tsx
import type { CategoryId } from '../types'
import TranscriptDisplay from './TranscriptDisplay'
import TriggerButtons from './TriggerButtons'

interface ControlPanelProps {
  transcriptText: string
  isListening: boolean
  isGenerating: boolean
  onlineCount: number
  roomId: string
  onTrigger: (category: CategoryId) => void
  onToggleListening: () => void
}

export default function ControlPanel({
  transcriptText,
  isListening,
  isGenerating,
  onlineCount,
  roomId,
  onTrigger,
  onToggleListening,
}: ControlPanelProps) {
  const boardUrl = `${window.location.origin}/room/${roomId}`

  const copyLink = () => {
    navigator.clipboard.writeText(boardUrl)
  }

  return (
    <div className="w-[380px] bg-slate-800 text-slate-200 rounded-lg p-4 flex flex-col gap-4">
      <TranscriptDisplay text={transcriptText} />
      <TriggerButtons onTrigger={onTrigger} isGenerating={isGenerating} />

      {/* 狀態列 */}
      <div className="flex justify-between items-center text-slate-500 text-xs">
        <span>
          {isListening ? '🟢' : '🔴'} {isListening ? '收音中' : '已暫停'} ｜ 👥 {onlineCount} 人在線
        </span>
        <div className="flex gap-2">
          <button
            onClick={onToggleListening}
            className="hover:text-slate-300 transition-colors"
          >
            {isListening ? '⏸️' : '▶️'}
          </button>
          <button
            onClick={copyLink}
            className="hover:text-slate-300 transition-colors"
            title="複製學員連結"
          >
            🔗
          </button>
        </div>
      </div>
    </div>
  )
}
```

- [ ] **Step 4: Commit**

```bash
git add client/src/components/TranscriptDisplay.tsx client/src/components/TriggerButtons.tsx client/src/components/ControlPanel.tsx
git commit -m "feat: 實作控制面板元件（逐字稿、觸發按鈕、狀態列）"
```

---

## Task 12: 前端 — 組裝頁面（BoardPage + ControlPage）

**Files:**
- Modify: `client/src/pages/BoardPage.tsx`
- Modify: `client/src/pages/ControlPage.tsx`

- [ ] **Step 1: 實作 BoardPage（學員端）**

```tsx
// client/src/pages/BoardPage.tsx
import { useParams } from 'react-router-dom'
import { useState, useCallback } from 'react'
import { useWebSocket } from '../hooks/useWebSocket'
import Board from '../components/Board'
import type { Card, ServerMessage } from '../types'

export default function BoardPage() {
  const { roomId } = useParams<{ roomId: string }>()
  const [cards, setCards] = useState<Card[]>([])
  const [onlineCount, setOnlineCount] = useState(0)
  const [roomName, setRoomName] = useState('')

  const handleMessage = useCallback((msg: ServerMessage) => {
    switch (msg.type) {
      case 'room-joined':
        setCards(msg.cards)
        setOnlineCount(msg.onlineCount)
        break
      case 'card-added':
        setCards((prev) => [...prev, msg.card])
        break
      case 'card-deleted':
        setCards((prev) => prev.filter((c) => c.id !== msg.cardId))
        break
      case 'online-count':
        setOnlineCount(msg.count)
        break
    }
  }, [])

  const { send, isConnected } = useWebSocket({ onMessage: handleMessage })

  // 連線後加入房間
  useState(() => {
    if (roomId) {
      // useWebSocket 連線後自動觸發
      const interval = setInterval(() => {
        if (isConnected) {
          send({ type: 'join-room', roomId })
          clearInterval(interval)
        }
      }, 100)
      return () => clearInterval(interval)
    }
  })

  return <Board roomName={roomName || roomId} cards={cards} onlineCount={onlineCount} />
}
```

- [ ] **Step 2: 實作 ControlPage（講師端）**

```tsx
// client/src/pages/ControlPage.tsx
import { useParams } from 'react-router-dom'
import { useState, useCallback, useEffect } from 'react'
import { useWebSocket } from '../hooks/useWebSocket'
import { useSpeechRecognition } from '../hooks/useSpeechRecognition'
import { useKeyboardShortcut } from '../hooks/useKeyboardShortcut'
import Board from '../components/Board'
import ControlPanel from '../components/ControlPanel'
import type { Card, CategoryId, ServerMessage } from '../types'

export default function ControlPage() {
  const { roomId } = useParams<{ roomId: string }>()
  const [cards, setCards] = useState<Card[]>([])
  const [onlineCount, setOnlineCount] = useState(0)
  const [isGenerating, setIsGenerating] = useState(false)
  const [joined, setJoined] = useState(false)

  const { isListening, currentText, startListening, stopListening, getBufferedTranscript } =
    useSpeechRecognition()

  const handleMessage = useCallback((msg: ServerMessage) => {
    switch (msg.type) {
      case 'room-created':
        break
      case 'room-joined':
        setCards(msg.cards)
        setOnlineCount(msg.onlineCount)
        setJoined(true)
        break
      case 'card-added':
        setCards((prev) => [...prev, msg.card])
        setIsGenerating(false)
        break
      case 'card-deleted':
        setCards((prev) => prev.filter((c) => c.id !== msg.cardId))
        break
      case 'card-generating':
        setIsGenerating(true)
        break
      case 'online-count':
        setOnlineCount(msg.count)
        break
      case 'error':
        setIsGenerating(false)
        console.error(msg.message)
        break
    }
  }, [])

  const { send, isConnected } = useWebSocket({ onMessage: handleMessage })

  // 連線後加入房間
  useEffect(() => {
    if (isConnected && roomId && !joined) {
      send({ type: 'join-room', roomId })
    }
  }, [isConnected, roomId, joined, send])

  // 連線後自動開始收音
  useEffect(() => {
    if (joined && !isListening) {
      startListening()
    }
  }, [joined])

  const triggerCardGeneration = useCallback(
    (category: CategoryId) => {
      if (!roomId || isGenerating) return
      const transcript = getBufferedTranscript()
      if (!transcript.trim()) return

      send({
        type: 'generate-card',
        roomId,
        transcript,
        category,
      })
    },
    [roomId, isGenerating, send, getBufferedTranscript]
  )

  const handleDeleteCard = useCallback(
    (cardId: string) => {
      if (!roomId) return
      send({ type: 'delete-card', roomId, cardId })
    },
    [roomId, send]
  )

  // 快捷鍵
  useKeyboardShortcut(triggerCardGeneration)

  const toggleListening = () => {
    if (isListening) {
      stopListening()
    } else {
      startListening()
    }
  }

  return (
    <div className="min-h-screen bg-slate-950 flex gap-4 p-4">
      {/* 控制面板 */}
      <ControlPanel
        transcriptText={currentText}
        isListening={isListening}
        isGenerating={isGenerating}
        onlineCount={onlineCount}
        roomId={roomId || ''}
        onTrigger={triggerCardGeneration}
        onToggleListening={toggleListening}
      />

      {/* 看板預覽 */}
      <Board
        roomName={roomId}
        cards={cards}
        onlineCount={onlineCount}
        onDeleteCard={handleDeleteCard}
      />
    </div>
  )
}
```

- [ ] **Step 3: 啟動完整應用測試**

```bash
# Terminal 1
npm run dev -w server

# Terminal 2
npm run dev -w client
```

測試流程：
1. 打開 `http://localhost:5173/control/test-room` — 看到控制面板 + 看板
2. 另一個分頁打開 `http://localhost:5173/room/test-room` — 看到學員看板
3. 在控制面板說話 → 按觸發按鈕 → 確認卡片出現在兩邊

- [ ] **Step 4: Commit**

```bash
git add client/src/pages/BoardPage.tsx client/src/pages/ControlPage.tsx
git commit -m "feat: 組裝看板頁面與控制面板頁面（完整即時流程）"
```

---

## Task 13: 講師建立房間入口頁

**Files:**
- Modify: `client/src/App.tsx`

- [ ] **Step 1: 更新首頁為建立房間表單**

```tsx
// client/src/App.tsx
import { useState } from 'react'
import { Routes, Route, useNavigate } from 'react-router-dom'
import BoardPage from './pages/BoardPage'
import ControlPage from './pages/ControlPage'

function HomePage() {
  const [roomName, setRoomName] = useState('')
  const navigate = useNavigate()

  const createRoom = () => {
    const roomId = roomName.trim().toLowerCase().replace(/\s+/g, '-') || `room-${Date.now()}`
    navigate(`/control/${roomId}`)
  }

  return (
    <div className="flex items-center justify-center min-h-screen bg-slate-900 text-slate-200">
      <div className="text-center">
        <h1 className="text-2xl font-bold mb-2">📋 即時教學看板</h1>
        <p className="text-slate-400 mb-6">AI 即時生成教學卡片，學員同步觀看</p>

        <div className="flex gap-2 max-w-sm mx-auto">
          <input
            type="text"
            value={roomName}
            onChange={(e) => setRoomName(e.target.value)}
            placeholder="課程名稱（例如：React 入門）"
            className="flex-1 bg-slate-800 border border-slate-700 rounded-md px-3 py-2 text-sm text-slate-200 placeholder-slate-500 focus:outline-none focus:border-indigo-500"
            onKeyDown={(e) => e.key === 'Enter' && createRoom()}
          />
          <button
            onClick={createRoom}
            className="bg-indigo-600 hover:bg-indigo-500 text-white px-4 py-2 rounded-md text-sm font-medium transition-colors"
          >
            建立房間
          </button>
        </div>
      </div>
    </div>
  )
}

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<HomePage />} />
      <Route path="/room/:roomId" element={<BoardPage />} />
      <Route path="/control/:roomId" element={<ControlPage />} />
    </Routes>
  )
}
```

- [ ] **Step 2: 確認首頁能正常建立房間並跳轉**

打開 `http://localhost:5173`，輸入課程名稱，點建立，應跳轉到 `/control/<roomId>`

- [ ] **Step 3: Commit**

```bash
git add client/src/App.tsx
git commit -m "feat: 新增首頁建立房間入口"
```

---

## Task 14: 匯出卡片功能

**Files:**
- Modify: `client/src/components/ControlPanel.tsx`

- [ ] **Step 1: 在控制面板加入匯出按鈕**

在 `ControlPanel.tsx` 的狀態列區塊，加入匯出功能：

```tsx
// 在 ControlPanelProps 加入
onExport: () => void

// 在狀態列的按鈕群組加入
<button
  onClick={onExport}
  className="hover:text-slate-300 transition-colors"
  title="匯出卡片"
>
  📥
</button>
```

- [ ] **Step 2: 在 ControlPage 處理匯出**

在 `ControlPage.tsx` 的 `handleMessage` 加入 `export-result` 處理：

```tsx
case 'export-result': {
  // 下載 Markdown 檔案
  const blob = new Blob([msg.markdown], { type: 'text/markdown' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = `${roomId}-cards.md`
  a.click()
  URL.revokeObjectURL(url)
  break
}
```

新增匯出處理函式並傳給 ControlPanel：

```tsx
const handleExport = useCallback(() => {
  if (!roomId) return
  send({ type: 'export-cards', roomId })
}, [roomId, send])

// 在 JSX 中
<ControlPanel
  ...
  onExport={handleExport}
/>
```

- [ ] **Step 3: 測試匯出功能**

在控制面板生成幾張卡片後，點匯出按鈕，確認下載了 Markdown 檔案

- [ ] **Step 4: Commit**

```bash
git add client/src/components/ControlPanel.tsx client/src/pages/ControlPage.tsx
git commit -m "feat: 新增匯出卡片為 Markdown 功能"
```

---

## Task 15: Vitest 設定與全部測試通過

**Files:**
- Create: `server/vitest.config.ts`
- Create: `client/vitest.config.ts`

- [ ] **Step 1: 設定 server vitest**

```typescript
// server/vitest.config.ts
import { defineConfig } from 'vitest/config'

export default defineConfig({
  test: {
    globals: true,
  },
})
```

- [ ] **Step 2: 設定 client vitest**

```typescript
// client/vitest.config.ts
import { defineConfig } from 'vitest/config'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  test: {
    environment: 'jsdom',
    globals: true,
    setupFiles: [],
  },
})
```

- [ ] **Step 3: 執行所有測試**

```bash
npm test -w server && npm test -w client
```

Expected: 所有測試 PASS

- [ ] **Step 4: Commit**

```bash
git add server/vitest.config.ts client/vitest.config.ts
git commit -m "chore: 設定 vitest（server + client）"
```

---

## Task 16: 端到端手動驗收

- [ ] **Step 1: 啟動完整應用**

```bash
npm run dev
```

- [ ] **Step 2: 驗收流程**

1. 打開 `http://localhost:5173` → 輸入「React 入門」→ 建立房間
2. 看到控制面板 + 看板預覽
3. 複製學員連結 → 新分頁打開 → 看到學員端看板
4. 講師端對著麥克風說話 → 確認逐字稿出現在控制面板
5. 按下「💡 概念」按鈕 → 確認 2-4 秒後卡片出現在兩邊
6. 試用快捷鍵 ⌘2 → 確認案例卡片生成
7. 講師端刪除一張卡片 → 確認學員端也消失
8. 點匯出 → 確認下載 Markdown 檔案

- [ ] **Step 3: 最終 Commit**

```bash
git add -A
git commit -m "chore: MVP 完成 — 即時教學看板"
```
