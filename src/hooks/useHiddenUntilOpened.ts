'use client'

import { useCallback, useState } from 'react'

import type { RefObject } from 'react'

export function useHiddenUntilOpened(ref: RefObject<HTMLElement | null>) {
  const [hasOpened, setHasOpened] = useState(false)

  const reveal = useCallback(() => {
    const element = ref.current
    if (element?.hidden) {
      element.hidden = false
      element.getBoundingClientRect()
    }
    setHasOpened(true)
  }, [ref])

  return { hidden: !hasOpened, reveal }
}
