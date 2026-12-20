import type { DraftStreamEvent } from './streamEvents'
import type { AiAction } from './types'

const connectionMessage = 'Nie udało się połączyć z serwerem. Sprawdź internet i spróbuj ponownie.'

const interruptedMessage = 'Generowanie zostało przerwane. Spróbuj ponownie.'

export function isAbort(error: unknown): boolean {
  return error instanceof Error && error.name === 'AbortError'
}

export function errorMessage(error: unknown): string {
  return error instanceof Error ? error.message : connectionMessage
}

async function post(action: AiAction, body: unknown, signal?: AbortSignal): Promise<Response> {
  let response: Response
  try {
    response = await fetch(`/api/ai/${action}`, {
      method: 'POST',
      credentials: 'include',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
      signal,
    })
  } catch (error) {
    if (isAbort(error)) throw error
    throw new Error(connectionMessage, { cause: error })
  }
  if (response.ok) return response
  const failure = (await response.json().catch(() => null)) as { error?: string } | null
  throw new Error(failure?.error ?? connectionMessage)
}

export async function requestAi<Result>(
  action: AiAction,
  body: unknown,
  signal?: AbortSignal,
): Promise<Result> {
  const response = await post(action, body, signal)
  return (await response.json()) as Result
}

export async function streamDraft(
  body: unknown,
  onText: (text: string) => void,
  signal?: AbortSignal,
): Promise<string[]> {
  const response = await post('blog-draft', body, signal)
  if (!response.body) throw new Error(interruptedMessage)
  const reader = response.body.getReader()
  const decoder = new TextDecoder()
  let buffer = ''
  for (;;) {
    const { done, value } = await reader.read()
    buffer += done ? decoder.decode() : decoder.decode(value, { stream: true })
    const lines = buffer.split('\n')
    buffer = lines.pop() ?? ''
    for (const line of lines.filter(Boolean)) {
      const event = JSON.parse(line) as DraftStreamEvent
      if (event.type === 'text') onText(event.text)
      if (event.type === 'error') throw new Error(event.message)
      if (event.type === 'done') return event.warnings
    }
    if (done) throw new Error(interruptedMessage)
  }
}
