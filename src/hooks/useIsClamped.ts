import { useEffect, useState } from 'react'

import type { RefObject } from 'react'

export function useIsClamped(ref: RefObject<HTMLElement | null>, enabled = true): boolean {
  const [isClamped, setIsClamped] = useState(false)

  useEffect(() => {
    const element = ref.current
    if (!element || !enabled || typeof ResizeObserver === 'undefined') return
    const observer = new ResizeObserver(() =>
      setIsClamped(element.scrollHeight > element.clientHeight + 1),
    )
    observer.observe(element)
    return () => observer.disconnect()
  }, [ref, enabled])

  return isClamped
}
