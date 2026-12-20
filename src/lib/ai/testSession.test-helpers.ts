import type { AiClient, AiRequest, AiSession } from './types'

export const testUsage = {
  inputTokens: 100,
  outputTokens: 50,
  cacheReadTokens: 1_000,
  cacheWriteTokens: 20,
}

export function createTestSession(answers: string[]): AiSession & { requests: AiRequest[] } {
  const requests: AiRequest[] = []
  const client: AiClient = {
    run: async (request) => {
      requests.push(request)
      const text = answers[Math.min(requests.length, answers.length) - 1]
      return { text, usage: testUsage, model: 'model-testowy' }
    },
  }
  return { client, system: 'system', requests }
}
