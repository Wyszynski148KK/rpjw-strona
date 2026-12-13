'use client'

import { useCallback, useState } from 'react'

import { Button } from '@/components/ui/Button'
import { copyToClipboard } from '@/components/ui/CopyButton/copyToClipboard'
import { Toast } from '@/components/ui/Toast'

export type CopyLinkButtonProps = {
  url: string
}

export const copiedMessage = 'Skopiowano link'

export const manualCopyPrompt = 'Skopiuj link do wpisu:'

export function CopyLinkButton({ url }: CopyLinkButtonProps) {
  const [message, setMessage] = useState<string | null>(null)
  const dismiss = useCallback(() => setMessage(null), [])

  const handleClick = async () => {
    if (await copyToClipboard(url)) {
      setMessage(copiedMessage)
      return
    }
    window.prompt(manualCopyPrompt, url)
  }

  return (
    <>
      <Button
        type="button"
        variant="line"
        size="sm"
        onClick={handleClick}
        aria-label="Kopiuj link do wpisu"
      >
        Kopiuj link
      </Button>
      <Toast message={message} onDismiss={dismiss} />
    </>
  )
}
