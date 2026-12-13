'use client'

import { useEffect, useState } from 'react'

import type { RefObject } from 'react'

type InViewOptions = {
  rootMargin?: string
  threshold?: number | number[]
  once?: boolean
  enabled?: boolean
}

function isObserverAvailable(): boolean {
  return typeof IntersectionObserver !== 'undefined'
}

export function useInView<T extends Element>(
  targetRef: RefObject<T | null>,
  { rootMargin = '0px', threshold = 0, once = true, enabled = true }: InViewOptions = {},
): boolean {
  const [isInView, setIsInView] = useState(false)

  useEffect(() => {
    const target = targetRef.current
    if (!enabled || !target) return

    if (!isObserverAvailable()) {
      let active = true
      queueMicrotask(() => {
        if (active) setIsInView(true)
      })
      return () => {
        active = false
      }
    }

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
  }, [enabled, once, rootMargin, targetRef, threshold])

  return isInView
}
