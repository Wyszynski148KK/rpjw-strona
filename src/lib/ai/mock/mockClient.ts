import { AiError } from '../errors'
import { mockResponses } from './fixtures'

import type { AiClient } from '../types'

const chunkLength = 60
const chunkDelayMs = 15

export const mockModel = 'mock'

const mockUsage = {
  inputTokens: 1_000,
  outputTokens: 400,
  cacheReadTokens: 0,
  cacheWriteTokens: 0,
}

function wait(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms))
}

export const mockAiClient: AiClient = {
  async run({ action, signal }, onText) {
    const text = mockResponses[action]
    if (onText) {
      for (let start = 0; start < text.length; start += chunkLength) {
        if (signal?.aborted) throw new AiError('aborted', { usage: mockUsage, model: mockModel })
        onText(text.slice(start, start + chunkLength))
        await wait(chunkDelayMs)
      }
    }
    return { text, usage: mockUsage, model: mockModel }
  },
}
