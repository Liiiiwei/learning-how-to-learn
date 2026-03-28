import { describe, it, expect } from 'vitest'
import { getTranscriptBuffer } from '../../src/hooks/useSpeechRecognition'

describe('getTranscriptBuffer', () => {
  it('回傳最近 60 秒內的逐字稿', () => {
    const now = Date.now()
    const entries = [
      { text: '舊的內容', timestamp: now - 70000 },
      { text: '新的內容', timestamp: now - 30000 },
      { text: '最新內容', timestamp: now - 5000 },
    ]
    const result = getTranscriptBuffer(entries, 60000)
    expect(result).toBe('新的內容 最新內容')
    expect(result).not.toContain('舊的內容')
  })

  it('空陣列回傳空字串', () => {
    expect(getTranscriptBuffer([], 60000)).toBe('')
  })
})
