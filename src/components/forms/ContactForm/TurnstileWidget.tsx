'use client'

import { useEffect, useRef } from 'react'

import { useInView } from '@/hooks/useInView'

import styles from './ContactForm.module.css'

type TurnstileRenderOptions = {
  sitekey: string
  language: string
  appearance: 'always' | 'execute' | 'interaction-only'
  callback: (token: string) => void
  'expired-callback': () => void
  'error-callback': () => void
}

type TurnstileApi = {
  render: (container: HTMLElement, options: TurnstileRenderOptions) => string
  reset: (widgetId: string) => void
  remove: (widgetId: string) => void
}

declare global {
  interface Window {
    turnstile?: TurnstileApi
  }
}

export const turnstileScriptUrl =
  'https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit'

let scriptPromise: Promise<TurnstileApi> | null = null

function loadTurnstile(): Promise<TurnstileApi> {
  if (window.turnstile) return Promise.resolve(window.turnstile)
  scriptPromise ??= new Promise<TurnstileApi>((resolve, reject) => {
    const script = document.createElement('script')
    script.src = turnstileScriptUrl
    script.async = true
    script.defer = true
    script.onload = () =>
      window.turnstile ? resolve(window.turnstile) : reject(new Error('Brak API Turnstile'))
    script.onerror = () => {
      scriptPromise = null
      reject(new Error('Nie udało się wczytać Turnstile'))
    }
    document.head.appendChild(script)
  })
  return scriptPromise
}

export type TurnstileWidgetProps = {
  siteKey: string
  onToken: (token: string | null) => void
  resetSignal?: number
}

export function TurnstileWidget({ siteKey, onToken, resetSignal = 0 }: TurnstileWidgetProps) {
  const containerRef = useRef<HTMLDivElement>(null)
  const formRef = useRef<HTMLFormElement | null>(null)
  const widgetIdRef = useRef<string | null>(null)
  const onTokenRef = useRef(onToken)

  useEffect(() => {
    formRef.current = containerRef.current?.closest('form') ?? null
  }, [])

  const isFormNearViewport = useInView(formRef, { rootMargin: '600px 0px' })

  useEffect(() => {
    onTokenRef.current = onToken
  }, [onToken])

  useEffect(() => {
    if (!isFormNearViewport) return
    let cancelled = false
    loadTurnstile()
      .then((api) => {
        if (cancelled || !containerRef.current) return
        widgetIdRef.current = api.render(containerRef.current, {
          sitekey: siteKey,
          language: 'pl',
          appearance: 'interaction-only',
          callback: (token) => onTokenRef.current(token),
          'expired-callback': () => onTokenRef.current(null),
          'error-callback': () => onTokenRef.current(null),
        })
      })
      .catch((error: unknown) => console.error(error))
    return () => {
      cancelled = true
      if (widgetIdRef.current) window.turnstile?.remove(widgetIdRef.current)
      widgetIdRef.current = null
    }
  }, [isFormNearViewport, siteKey])

  useEffect(() => {
    if (resetSignal === 0 || !widgetIdRef.current) return
    onTokenRef.current(null)
    window.turnstile?.reset(widgetIdRef.current)
  }, [resetSignal])

  return <div ref={containerRef} className={styles.turnstile} />
}
