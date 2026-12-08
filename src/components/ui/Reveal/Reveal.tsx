'use client'

import { useEffect, useRef, useState } from 'react'

import { useInView } from '@/hooks/useInView'
import { cx } from '@/lib/utils/cx'

import styles from './Reveal.module.css'

import type { ReactNode } from 'react'

export type RevealProps = {
  children: ReactNode
  as?: 'div' | 'li' | 'article' | 'section'
  className?: string
}

type RevealMode = 'css' | 'observer' | 'static'

function supportsViewTimeline(): boolean {
  return typeof CSS !== 'undefined' && typeof CSS.supports === 'function' && CSS.supports('animation-timeline: view()')
}

function prefersReducedMotion(): boolean {
  return window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false
}

function isAboveFold(element: Element): boolean {
  return element.getBoundingClientRect().top < window.innerHeight
}

export function Reveal({ children, as: Element = 'div', className }: RevealProps) {
  const ref = useRef<HTMLDivElement>(null)
  const [mode, setMode] = useState<RevealMode>('css')
  const isInView = useInView(ref, { enabled: mode === 'observer', rootMargin: '0px 0px -10% 0px' })

  useEffect(() => {
    const element = ref.current
    if (!element || supportsViewTimeline()) return
    const nextMode: RevealMode = prefersReducedMotion() || isAboveFold(element) ? 'static' : 'observer'
    const frame = window.requestAnimationFrame(() => setMode(nextMode))
    return () => window.cancelAnimationFrame(frame)
  }, [])

  const stateClass = mode === 'observer' ? (isInView ? styles.shown : styles.pending) : undefined

  return (
    <Element
      ref={ref as never}
      className={cx(mode === 'css' && styles.reveal, stateClass, className)}
      data-reveal={mode}
    >
      {children}
    </Element>
  )
}
