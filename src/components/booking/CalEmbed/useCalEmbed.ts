'use client'

import { useEffect, useRef, useState } from 'react'

import { calcomEmbedJsUrl, calcomEmbedLoadTimeoutMs } from '@/config/calcom'
import { useInView } from '@/hooks/useInView'

import { calEmbedNamespace, calEmbedUi } from './embedConfig'

export type CalEmbedState = 'waiting' | 'loading' | 'ready' | 'failed'

function isEmbedScript(target: EventTarget | null): boolean {
  return target instanceof HTMLScriptElement && target.src === calcomEmbedJsUrl
}

function watchScriptError(onError: () => void): () => void {
  const handleError = (event: Event) => {
    if (isEmbedScript(event.target)) onError()
  }
  document.addEventListener('error', handleError, true)
  return () => document.removeEventListener('error', handleError, true)
}

export function useCalEmbed(timeoutMs = calcomEmbedLoadTimeoutMs) {
  const containerRef = useRef<HTMLDivElement>(null)
  const isNearViewport = useInView(containerRef, { rootMargin: '600px 0px' })
  const [result, setResult] = useState<'ready' | 'failed' | null>(null)
  const state: CalEmbedState = result ?? (isNearViewport ? 'loading' : 'waiting')

  useEffect(() => {
    if (!isNearViewport) return
    let active = true
    const finish = (outcome: 'ready' | 'failed') => {
      if (active) setResult((current) => (current === 'ready' ? current : outcome))
    }
    const fail = () => finish('failed')
    const timer = window.setTimeout(fail, timeoutMs)
    const stopWatchingScript = watchScriptError(fail)

    import('@calcom/embed-react')
      .then(({ getCalApi }) =>
        getCalApi({ namespace: calEmbedNamespace, embedJsUrl: calcomEmbedJsUrl }),
      )
      .then((cal) => {
        if (!active) return
        cal('ui', calEmbedUi)
        cal('on', {
          action: 'linkReady',
          callback: () => {
            window.clearTimeout(timer)
            finish('ready')
          },
        })
        cal('on', { action: 'linkFailed', callback: fail })
      })
      .catch(fail)

    return () => {
      active = false
      window.clearTimeout(timer)
      stopWatchingScript()
    }
  }, [isNearViewport, timeoutMs])

  return { containerRef, state }
}
