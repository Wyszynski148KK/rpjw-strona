import { toAiError } from '@/lib/ai/errors'

import { prepareAiRequest } from './prepareAiRequest'
import { reply, replyError } from './responses'

import type { AiAction, AiSession } from '@/lib/ai/types'
import type { Endpoint, PayloadRequest } from 'payload'
import type { z } from 'zod'

type JsonEndpointOptions<Input> = {
  action: AiAction
  schema: z.ZodType<Input>
  generate: (
    session: AiSession,
    input: Input,
    req: PayloadRequest,
  ) => Promise<Record<string, unknown>>
}

export function logAiFailure(req: PayloadRequest, action: AiAction, error: unknown): void {
  const { code, cause } = toAiError(error)
  if (code === 'aborted') return
  req.payload.logger.error({ err: cause ?? error, msg: `Asystent AI (${action}): ${code}` })
}

export function createJsonEndpoint<Input>({
  action,
  schema,
  generate,
}: JsonEndpointOptions<Input>): Endpoint {
  return {
    path: `/ai/${action}`,
    method: 'post',
    handler: async (req) => {
      const { response, prepared } = await prepareAiRequest(req, action, schema)
      if (response) return response
      try {
        return reply(await generate(prepared.session, prepared.input, req))
      } catch (error) {
        logAiFailure(req, action, error)
        const { message, status } = toAiError(error)
        return replyError(message, status)
      } finally {
        await prepared.finish()
      }
    },
  }
}
