'use client'

import { useEffect, useRef, useState } from 'react'

import type { ReactNode } from 'react'

export type HeaderPinProps = {
  className: string
  sentinelClassName: string
  children: ReactNode
}

export function HeaderPin({ className, sentinelClassName, children }: HeaderPinProps) {
  const sentinelRef = useRef<HTMLSpanElement | null>(null)
  const [isPinned, setIsPinned] = useState(false)

  useEffect(() => {
    const sentinel = sentinelRef.current
    if (!sentinel || typeof IntersectionObserver === 'undefined') return
    const observer = new IntersectionObserver(([entry]) => setIsPinned(!entry.isIntersecting))
    observer.observe(sentinel)
    return () => observer.disconnect()
  }, [])

  return (
    <>
      <span ref={sentinelRef} className={sentinelClassName} aria-hidden="true" />
      <header className={className} data-tone="dark" data-pinned={isPinned ? 'true' : 'false'}>
        {children}
      </header>
    </>
  )
}
