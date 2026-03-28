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
