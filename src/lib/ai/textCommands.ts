import { requestAi } from './requestAi'

import type { AiAction } from './types'

type TextCommandRequest = {
  action: Extract<AiAction, 'improve' | 'page-text'>
  mode: string
}

export type TextCommand = TextCommandRequest & { label: string }

export type TextCommandResult = { text: string; warnings: string[] }

export const toolbarTextCommands: TextCommand[] = [
  { action: 'page-text', mode: 'shorten', label: 'Skróć' },
  { action: 'page-text', mode: 'rephrase', label: 'Przeredaguj' },
  { action: 'page-text', mode: 'accessible', label: 'Bardziej przystępnie' },
  { action: 'improve', mode: 'errors', label: 'Popraw błędy' },
]

export const assistantTextCommands: TextCommand[] = [
  { action: 'improve', mode: 'style', label: 'Popraw styl' },
  { action: 'improve', mode: 'shorten', label: 'Skróć' },
  { action: 'improve', mode: 'simplify', label: 'Uprość język' },
  { action: 'improve', mode: 'errors', label: 'Popraw błędy' },
]

export function runTextCommand(
  { action, mode }: TextCommand,
  text: string,
  signal: AbortSignal,
): Promise<TextCommandResult> {
  return requestAi<TextCommandResult>(action, { mode, text }, signal)
}
