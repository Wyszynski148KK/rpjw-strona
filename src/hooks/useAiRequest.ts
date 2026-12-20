import { useCallback, useEffect, useRef, useState } from 'react'

import { errorMessage, isAbort } from '@/lib/ai/requestAi'

export type AiRequestRunner = <Result>(
  task: (signal: AbortSignal) => Promise<Result>,
) => Promise<Result | null>

export function useAiRequest() {
  const controller = useRef<AbortController | null>(null)
  const [pending, setPending] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const cancel = useCallback(() => {
    controller.current?.abort()
    controller.current = null
    setPending(false)
  }, [])

  useEffect(() => () => controller.current?.abort(), [])

  const run: AiRequestRunner = useCallback(async (task) => {
    controller.current?.abort()
    const current = new AbortController()
    controller.current = current
    setPending(true)
    setError(null)
    try {
      return await task(current.signal)
    } catch (failure) {
      if (!current.signal.aborted && !isAbort(failure)) setError(errorMessage(failure))
      return null
    } finally {
      if (controller.current === current) {
        controller.current = null
        setPending(false)
      }
    }
  }, [])

  return { pending, error, run, cancel }
}
