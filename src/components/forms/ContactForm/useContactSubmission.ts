'use client'

import { useRouter } from 'next/navigation'
import { useCallback, useEffect, useRef, useState } from 'react'

import { thankYouPath } from '@/lib/seo/paths'

import type { ContactFieldErrors, ContactResult, ContactVariant } from '@/lib/validation/contact'
import type { ContactSubmission } from '@/lib/validation/contactSchemas'

export type SubmitContact = (submission: ContactSubmission) => Promise<ContactResult>

type FailureStatus = Exclude<ContactResult['status'], 'success' | 'invalid'>

export const contactFailureMessages: Record<FailureStatus, string> = {
  rateLimited: '[DO UZUPEŁNIENIA]',
  verificationFailed: '[DO UZUPEŁNIENIA]',
  error: '[DO UZUPEŁNIENIA]',
}

const tokenConsumingStatuses: ContactResult['status'][] = ['verificationFailed', 'error']

export type UseContactSubmissionOptions = {
  variant: ContactVariant
  submit: SubmitContact
  onFieldErrors: (fieldErrors: ContactFieldErrors) => void
}

export function useContactSubmission({
  variant,
  submit,
  onFieldErrors,
}: UseContactSubmissionOptions) {
  const router = useRouter()
  const startedAtRef = useRef<number | null>(null)
  const honeypotRef = useRef<HTMLInputElement>(null)
  const tokenRef = useRef<string | null>(null)
  const [resetSignal, setResetSignal] = useState(0)
  const [failure, setFailure] = useState<FailureStatus | null>(null)
  const [redirecting, setRedirecting] = useState(false)

  useEffect(() => {
    startedAtRef.current = performance.now()
  }, [])

  const onToken = useCallback((token: string | null) => {
    tokenRef.current = token
  }, [])

  async function send(values: Record<string, unknown>) {
    setFailure(null)
    const now = performance.now()
    const result = await submit({
      variant,
      values,
      website: honeypotRef.current?.value ?? '',
      elapsedMs: now - (startedAtRef.current ?? now),
      turnstileToken: tokenRef.current ?? undefined,
    })
    if (result.status === 'success') {
      setRedirecting(true)
      router.push(thankYouPath)
      return
    }
    if (tokenConsumingStatuses.includes(result.status)) setResetSignal((value) => value + 1)
    if (result.status === 'invalid') return onFieldErrors(result.fieldErrors)
    setFailure(result.status)
  }

  return {
    send,
    honeypotRef,
    onToken,
    resetSignal,
    redirecting,
    failureMessage: failure ? contactFailureMessages[failure] : null,
  }
}
