import { toAiError } from '@/lib/ai/errors'
import { generateBlogDraft } from '@/lib/ai/generate'
import { buildWarnings } from '@/lib/ai/guardrails'

import { logAiFailure } from './shared/createJsonEndpoint'
import { blogDraftInput } from './shared/inputs'
import { prepareAiRequest } from './shared/prepareAiRequest'
import { noStoreHeaders } from './shared/responses'
import { encodeEvent } from './shared/streamEvents'

import type { DraftStreamEvent } from '@/lib/ai/streamEvents'
import type { Endpoint } from 'payload'

const action = 'blog-draft'

export const blogDraftEndpoint: Endpoint = {
  path: `/ai/${action}`,
  method: 'post',
  handler: async (req) => {
    const { response, prepared } = await prepareAiRequest(req, action, blogDraftInput)
    if (response) return response

    const { session, input, finish } = prepared
    const cancellation = new AbortController()
    const signal = session.signal
      ? AbortSignal.any([session.signal, cancellation.signal])
      : cancellation.signal

    const body = new ReadableStream<Uint8Array>({
      async start(controller) {
        const send = (event: DraftStreamEvent) => {
          if (!signal.aborted) controller.enqueue(encodeEvent(event))
        }
        try {
          const text = await generateBlogDraft({ ...session, signal }, input, (chunk) =>
            send({ type: 'text', text: chunk }),
          )
          send({ type: 'done', warnings: buildWarnings(text) })
        } catch (error) {
          logAiFailure(req, action, error)
          send({ type: 'error', message: toAiError(error).message })
        } finally {
          await finish()
          if (!cancellation.signal.aborted) controller.close()
        }
      },
      cancel() {
        cancellation.abort()
      },
    })
    return new Response(body, {
      headers: {
        ...noStoreHeaders,
        'Content-Type': 'application/x-ndjson; charset=utf-8',
        'X-Accel-Buffering': 'no',
      },
    })
  },
}
