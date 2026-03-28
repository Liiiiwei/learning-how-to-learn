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
