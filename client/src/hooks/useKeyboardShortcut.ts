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
