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
