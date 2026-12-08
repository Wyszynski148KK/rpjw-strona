'use client'

import { useEffect, useState, useSyncExternalStore } from 'react'

import type { RefObject } from 'react'

type InViewOptions = {
  rootMargin?: string
  threshold?: number | number[]
  once?: boolean
  enabled?: boolean
}

const subscribeNever = () => () => undefined

function useObserverMissing(): boolean {
  return useSyncExternalStore(
    subscribeNever,
    () => typeof IntersectionObserver === 'undefined',
    () => false,
  )
}

export function useInView<T extends Element>(
  targetRef: RefObject<T | null>,
  { rootMargin = '0px', threshold = 0, once = true, enabled = true }: InViewOptions = {},
): boolean {
  const [isInView, setIsInView] = useState(false)
  const observerMissing = useObserverMissing()

  useEffect(() => {
    const target = targetRef.current
    if (!enabled || !target || observerMissing) return

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setIsInView(true)
          if (once) observer.disconnect()
        } else if (!once) {
          setIsInView(false)
        }
      },
      { rootMargin, threshold },
    )
    observer.observe(target)
    return () => observer.disconnect()
  }, [enabled, observerMissing, once, rootMargin, targetRef, threshold])

  return isInView || (enabled && observerMissing)
}
