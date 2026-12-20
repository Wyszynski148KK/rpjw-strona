import { buildSystemPrompt, toOfficeContext } from '@/lib/ai/prompts/system'
import { aiRateLimiter, describeRateLimit } from '@/lib/ai/rateLimit'
import { loadAuthorStyle } from '@/lib/ai/samples'
import { getSamplesLimit } from '@/lib/ai/settings'
import { buildStylePrompt } from '@/lib/ai/style'
import {
  createUsageMeter,
  isMonthlyLimitReached,
  monthlyLimitMessage,
  recordAiUsage,
} from '@/lib/ai/usage'

import { rejectDisabled, rejectUnauthorized } from './access'
import { replyError } from './responses'

import type { AiAction, AiSession } from '@/lib/ai/types'
import type { PayloadRequest } from 'payload'
import type { z } from 'zod'

export type PreparedAiRequest<Input> = {
  input: Input
  session: AiSession
  finish: () => Promise<void>
}

type Preparation<Input> =
  | { response: Response; prepared?: never }
  | { response?: never; prepared: PreparedAiRequest<Input> }

async function readBody(req: PayloadRequest): Promise<unknown> {
  try {
    return await req.json?.()
  } catch {
    return undefined
  }
}

async function rejectOverLimit(req: PayloadRequest): Promise<Response | null> {
  if (await isMonthlyLimitReached(req.payload)) return replyError(monthlyLimitMessage, 429)
  const { allowed, retryAfterMs } = aiRateLimiter.consume(String(req.user?.id))
  return allowed ? null : replyError(describeRateLimit(retryAfterMs), 429)
}

async function buildSystem(req: PayloadRequest, action: AiAction): Promise<string> {
  const settings = await req.payload.findGlobal({
    slug: 'site-settings',
    depth: 0,
    overrideAccess: true,
  })
  const stylePrompt =
    action === 'style-analysis'
      ? ''
      : buildStylePrompt(await loadAuthorStyle(req.payload), action, getSamplesLimit())
  return buildSystemPrompt(toOfficeContext(settings), stylePrompt)
}

async function createSession(
  req: PayloadRequest,
  action: AiAction,
): Promise<Pick<PreparedAiRequest<unknown>, 'session' | 'finish'>> {
  const { getAiClient } = await import('@/lib/ai/client')
  const meter = createUsageMeter(getAiClient())
  const startedAt = Date.now()
  return {
    session: {
      client: meter.client,
      system: await buildSystem(req, action),
      signal: req.signal ?? undefined,
    },
    finish: async () => {
      const model = meter.model()
      if (!model || !req.user) return
      try {
        await recordAiUsage(req.payload, {
          userId: req.user.id,
          action,
          model,
          durationMs: Date.now() - startedAt,
          usage: meter.totals(),
        })
      } catch (error) {
        req.payload.logger.error({ err: error, msg: 'Nie udało się zapisać użycia AI' })
      }
    },
  }
}

export async function prepareAiRequest<Input>(
  req: PayloadRequest,
  action: AiAction,
  schema: z.ZodType<Input>,
): Promise<Preparation<Input>> {
  const denied = rejectUnauthorized(req) ?? (await rejectDisabled(req))
  if (denied) return { response: denied }

  const parsed = schema.safeParse(await readBody(req))
  if (!parsed.success) {
    return { response: replyError(parsed.error.issues[0]?.message ?? 'Nieprawidłowe dane.', 400) }
  }

  const limited = await rejectOverLimit(req)
  if (limited) return { response: limited }

  return { prepared: { input: parsed.data, ...(await createSession(req, action)) } }
}
