'use client'

import { useSyncExternalStore } from 'react'

import { Button } from '@/components/ui/Button'

export type NativeShareButtonProps = {
  url: string
  title: string
}

const noopSubscribe = () => () => {}

function canUseNativeShare(): boolean {
  return typeof navigator !== 'undefined' && typeof navigator.share === 'function'
}

export function NativeShareButton({ url, title }: NativeShareButtonProps) {
  const isAvailable = useSyncExternalStore(noopSubscribe, canUseNativeShare, () => false)
  if (!isAvailable) return null

  const handleClick = async () => {
    try {
      await navigator.share({ title, url })
    } catch {
      return
    }
  }

  return (
    <Button
      type="button"
      variant="line"
      size="sm"
      onClick={handleClick}
      aria-label="Udostępnij… w systemowym oknie"
    >
      Udostępnij…
    </Button>
  )
}
