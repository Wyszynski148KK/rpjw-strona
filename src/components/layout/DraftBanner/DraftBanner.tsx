'use client'

import { usePathname } from 'next/navigation'
import { useSyncExternalStore } from 'react'

import { exitPreviewRoute } from '@/lib/security/previewPath'

import styles from './DraftBanner.module.css'

const subscribeNever = () => () => undefined

function useIsInsideFrame(): boolean {
  return useSyncExternalStore(
    subscribeNever,
    () => window.self !== window.top,
    () => false,
  )
}

export function DraftBanner() {
  const pathname = usePathname()
  const isInsideFrame = useIsInsideFrame()
  if (isInsideFrame) return null

  return (
    <div className={styles.banner} role="status" data-tone="dark">
      <span>Podgląd na żywo</span>
      <a
        className={styles.exit}
        href={`${exitPreviewRoute}?path=${encodeURIComponent(pathname || '/')}`}
      >
        Zakończ podgląd
      </a>
    </div>
  )
}
