import 'server-only'

import Anthropic from '@anthropic-ai/sdk'
import { zodOutputFormat } from '@anthropic-ai/sdk/helpers/zod'

import { AiError } from './errors'
import { mockAiClient } from './mock/mockClient'
import { isAiMock } from './settings'

import type { AiErrorCode } from './errors'
import type { AiClient, AiRequest, AiUsageTotals } from './types'

const charactersPerToken = 3

let sdk: Anthropic | null = null

function getSdk(): Anthropic {
  sdk ??= new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY })
  return sdk
}

function getModel(): string {
  const model = process.env.ANTHROPIC_MODEL
  if (!model) throw new AiError('configuration')
  return model
}

export function toMessageParams(request: AiRequest, model: string): Anthropic.MessageStreamParams {
  const format = request.outputSchema ? zodOutputFormat(request.outputSchema) : null
  return {
    model,
    max_tokens: request.maxTokens,
    system: [{ type: 'text', text: request.system, cache_control: { type: 'ephemeral' } }],
    messages: [{ role: 'user', content: request.prompt }],
    output_config: {
      effort: request.effort,
      ...(format ? { format: { type: format.type, schema: format.schema } } : {}),
    },
  }
}

function toUsageTotals(usage: Anthropic.Usage): AiUsageTotals {
  return {
    inputTokens: usage.input_tokens,
    outputTokens: usage.output_tokens,
    cacheReadTokens: usage.cache_read_input_tokens ?? 0,
    cacheWriteTokens: usage.cache_creation_input_tokens ?? 0,
  }
}

function textOf(message: Anthropic.Message | undefined): string {
  return (message?.content ?? []).map((block) => (block.type === 'text' ? block.text : '')).join('')
}

function partialUsage(message: Anthropic.Message | undefined): AiUsageTotals | undefined {
  if (!message) return undefined
  const usage = toUsageTotals(message.usage)
  const estimatedOutput = Math.ceil(textOf(message).length / charactersPerToken)
  return { ...usage, outputTokens: Math.max(usage.outputTokens, estimatedOutput) }
}

export function toErrorCode(error: unknown, timedOut: boolean): AiErrorCode {
  if (timedOut || error instanceof Anthropic.APIConnectionTimeoutError) return 'timeout'
  if (error instanceof Anthropic.APIUserAbortError) return 'aborted'
  if (
    error instanceof Anthropic.AuthenticationError ||
    error instanceof Anthropic.PaymentRequiredError ||
    error instanceof Anthropic.PermissionDeniedError ||
    error instanceof Anthropic.NotFoundError
  ) {
    return 'configuration'
  }
  if (error instanceof Anthropic.RateLimitError || error instanceof Anthropic.InternalServerError) {
    return 'overloaded'
  }
  return 'failed'
}

const anthropicClient: AiClient = {
  async run(request, onText) {
    const model = getModel()
    const timeout = AbortSignal.timeout(request.timeoutMs)
    const signal = request.signal ? AbortSignal.any([request.signal, timeout]) : timeout
    const stream = getSdk().messages.stream(toMessageParams(request, model), { signal })
    if (onText) stream.on('text', (text) => onText(text))

    let message: Anthropic.Message
    try {
      message = await stream.finalMessage()
    } catch (error) {
      throw new AiError(toErrorCode(error, timeout.aborted), {
        cause: error,
        usage: partialUsage(stream.currentMessage),
        model,
      })
    }

    const usage = toUsageTotals(message.usage)
    if (message.stop_reason === 'refusal') throw new AiError('refusal', { usage, model })
    if (message.stop_reason === 'max_tokens') throw new AiError('truncated', { usage, model })
    return { text: textOf(message), usage, model }
  },
}

export function getAiClient(): AiClient {
  return isAiMock() ? mockAiClient : anthropicClient
}
