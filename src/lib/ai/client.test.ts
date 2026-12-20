import Anthropic from '@anthropic-ai/sdk'

import { getAiClient, toErrorCode, toMessageParams } from './client'
import { mockAiClient } from './mock/mockClient'
import { titlesOutputSchema } from './schemas'

import type { AiRequest } from './types'

const request: AiRequest = {
  action: 'titles',
  system: 'Zasady i styl',
  prompt: 'Zadanie',
  effort: 'low',
  maxTokens: 1000,
  timeoutMs: 1000,
}

describe('klient AI', () => {
  afterEach(() => vi.unstubAllEnvs())

  it('oznacza stałą część promptu do pamięci podręcznej', () => {
    const params = toMessageParams(request, 'model')
    expect(params.system).toEqual([
      { type: 'text', text: 'Zasady i styl', cache_control: { type: 'ephemeral' } },
    ])
    expect(params.messages).toEqual([{ role: 'user', content: 'Zadanie' }])
    expect(params.output_config).toEqual({ effort: 'low' })
  })

  it('dla odpowiedzi strukturalnych wysyła schemat JSON', () => {
    const params = toMessageParams({ ...request, outputSchema: titlesOutputSchema }, 'model')
    expect(params.output_config?.format).toMatchObject({ type: 'json_schema' })
  })

  it('rozpoznaje przekroczenie czasu i błędy dostawcy', () => {
    const failure = (status: number) =>
      Anthropic.APIError.generate(status, undefined, 'błąd', new Headers())
    expect(toErrorCode(new Error('x'), true)).toBe('timeout')
    expect(toErrorCode(failure(401), false)).toBe('configuration')
    expect(toErrorCode(failure(429), false)).toBe('overloaded')
    expect(toErrorCode(failure(529), false)).toBe('overloaded')
    expect(toErrorCode(failure(400), false)).toBe('failed')
    expect(toErrorCode(new Anthropic.APIUserAbortError(), false)).toBe('aborted')
  })

  it('w trybie testowym nie używa prawdziwego klienta', () => {
    vi.stubEnv('AI_MOCK', 'true')
    expect(getAiClient()).toBe(mockAiClient)
  })
})
