import { applyCalcomWebhook } from '@/lib/calcom/applyWebhook'
import { createPayloadBookingStore } from '@/lib/calcom/payloadBookingStore'
import { parseCalcomWebhook } from '@/lib/calcom/webhookPayload'
import { calcomSignatureHeader, verifyCalcomSignature } from '@/lib/calcom/webhookSignature'

import type { Endpoint, PayloadRequest } from 'payload'

const noStoreHeaders = { 'Cache-Control': 'no-store' }

const maxBodyBytes = 512 * 1024

function reply(body: Record<string, unknown>, status = 200): Response {
  return Response.json(body, { status, headers: noStoreHeaders })
}

function parseJson(rawBody: string): unknown {
  try {
    return JSON.parse(rawBody)
  } catch {
    return null
  }
}

export async function handleCalcomWebhook(req: PayloadRequest): Promise<Response> {
  const secret = process.env.CALCOM_WEBHOOK_SECRET
  if (!secret) return reply({ error: 'Webhook Cal.com nie jest skonfigurowany' }, 503)

  const rawBody = (await req.text?.().catch(() => '')) ?? ''
  if (Buffer.byteLength(rawBody, 'utf8') > maxBodyBytes) {
    return reply({ error: 'Zbyt duże żądanie' }, 413)
  }
  if (!verifyCalcomSignature(rawBody, req.headers.get(calcomSignatureHeader), secret)) {
    return reply({ error: 'Nieprawidłowy podpis' }, 401)
  }

  const parsed = parseCalcomWebhook(parseJson(rawBody))
  if (parsed.kind === 'invalid') return reply({ error: 'Nieprawidłowe dane webhooka' }, 400)
  if (parsed.kind === 'ignored') return reply({ status: 'ignored', trigger: parsed.triggerEvent })

  try {
    const outcome = await applyCalcomWebhook(createPayloadBookingStore(req.payload), parsed.event)
    return reply({ status: outcome, trigger: parsed.event.triggerEvent })
  } catch (error) {
    req.payload.logger.error(
      { err: error, uid: parsed.event.payload.uid },
      'Błąd zapisu webhooka Cal.com',
    )
    return reply({ error: 'Nie udało się zapisać rezerwacji' }, 500)
  }
}

export const calcomWebhookEndpoint: Endpoint = {
  path: '/webhooks/calcom',
  method: 'post',
  handler: handleCalcomWebhook,
}
