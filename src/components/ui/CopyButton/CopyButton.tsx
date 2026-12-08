'use client'

import { useCallback, useState } from 'react'

import { Button } from '@/components/ui/Button'
import { Toast } from '@/components/ui/Toast'

import { copyToClipboard } from './copyToClipboard'

import type { ButtonSize, ButtonVariant } from '@/components/ui/Button'
import type { ReactNode } from 'react'

export type CopyButtonProps = {
  value: string
  label: string
  successMessage?: string
  errorMessage?: string
  variant?: ButtonVariant
  size?: ButtonSize
  children?: ReactNode
  className?: string
}

export function CopyButton({
  value,
  label,
  successMessage = 'Skopiowano ✓',
  errorMessage = '[DO UZUPEŁNIENIA]',
  variant = 'line',
  size,
  children,
  className,
}: CopyButtonProps) {
  const [message, setMessage] = useState<string | null>(null)
  const dismiss = useCallback(() => setMessage(null), [])

  const handleClick = async () => {
    const copied = await copyToClipboard(value)
    setMessage(copied ? successMessage : errorMessage)
  }

  return (
    <>
      <Button
        variant={variant}
        size={size}
        icon="copy"
        onClick={handleClick}
        aria-label={children ? undefined : label}
        title={label}
        className={className}
      >
        {children}
      </Button>
      <Toast message={message} onDismiss={dismiss} />
    </>
  )
}
