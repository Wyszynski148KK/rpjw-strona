'use client'

import dynamic from 'next/dynamic'
import { useMemo } from 'react'

import { Skeleton } from '@/components/ui/Skeleton'
import { calcomEmbedJsUrl, calcomOrigin } from '@/config/calcom'

import styles from './CalEmbed.module.css'
import { buildCalEmbedConfig, calEmbedNamespace } from './embedConfig'
import { useCalEmbed } from './useCalEmbed'

import type { ReactNode } from 'react'

const Cal = dynamic(() => import('@calcom/embed-react'), { ssr: false })

export type CalEmbedProps = {
  calLink: string
  notes?: string | null
  fallback: ReactNode
  timeoutMs?: number
}

export function CalEmbed({ calLink, notes = null, fallback, timeoutMs }: CalEmbedProps) {
  const { containerRef, state } = useCalEmbed(timeoutMs)
  const config = useMemo(() => buildCalEmbedConfig(notes), [notes])

  if (state === 'failed') {
    return <div className={styles.frame}>{fallback}</div>
  }

  return (
    <div
      ref={containerRef}
      className={styles.frame}
      data-testid="cal-embed"
      data-state={state}
      aria-busy={state !== 'ready'}
    >
      {state !== 'ready' && (
        <div className={styles.skeleton} role="status">
          <span className="srOnly">Wczytywanie kalendarza rezerwacji…</span>
          <Skeleton variant="text" width="40%" height="22px" />
          <Skeleton variant="text" width="65%" />
          <div className={styles.skeletonGrid}>
            <Skeleton height="96px" />
            <Skeleton height="96px" />
          </div>
          <Skeleton height="260px" />
        </div>
      )}
      {state !== 'waiting' && (
        <Cal
          namespace={calEmbedNamespace}
          calLink={calLink}
          calOrigin={calcomOrigin}
          embedJsUrl={calcomEmbedJsUrl}
          config={config}
          className={styles.calendar}
        />
      )}
      <noscript>{fallback}</noscript>
    </div>
  )
}
