import { z } from 'zod'

export const handledTriggers = [
  'BOOKING_CREATED',
  'BOOKING_REQUESTED',
  'BOOKING_RESCHEDULED',
  'BOOKING_CANCELLED',
  'BOOKING_REJECTED',
  'BOOKING_PAID',
] as const

export type HandledTrigger = (typeof handledTriggers)[number]

const optionalText = z.string().nullish()

const attendeeSchema = z.object({
  name: optionalText,
  email: optionalText,
  phoneNumber: optionalText,
  timeZone: optionalText,
})

export const bookingPayloadSchema = z.object({
  uid: z.string().min(1),
  type: optionalText,
  eventTypeSlug: optionalText,
  title: optionalText,
  startTime: optionalText,
  endTime: optionalText,
  location: optionalText,
  additionalNotes: optionalText,
  status: optionalText,
  rescheduleUid: optionalText,
  fromReschedule: optionalText,
  paid: z.boolean().nullish(),
  price: z.number().nullish(),
  attendees: z.array(attendeeSchema).nullish(),
  responses: z.record(z.string(), z.unknown()).nullish(),
  metadata: z.object({ videoCallUrl: optionalText }).nullish(),
  videoCallData: z.object({ url: optionalText }).nullish(),
})

export type CalcomBookingPayload = z.infer<typeof bookingPayloadSchema>

export type CalcomWebhookEvent = {
  triggerEvent: HandledTrigger
  payload: CalcomBookingPayload
}

const envelopeSchema = z.object({
  triggerEvent: z.string().min(1),
  payload: z.unknown(),
})

export type ParsedWebhook =
  | { kind: 'event'; event: CalcomWebhookEvent }
  | { kind: 'ignored'; triggerEvent: string }
  | { kind: 'invalid' }

function isHandledTrigger(trigger: string): trigger is HandledTrigger {
  return (handledTriggers as readonly string[]).includes(trigger)
}

export function parseCalcomWebhook(body: unknown): ParsedWebhook {
  const envelope = envelopeSchema.safeParse(body)
  if (!envelope.success) return { kind: 'invalid' }
  const { triggerEvent } = envelope.data
  if (!isHandledTrigger(triggerEvent)) return { kind: 'ignored', triggerEvent }
  const payload = bookingPayloadSchema.safeParse(envelope.data.payload)
  if (!payload.success) return { kind: 'invalid' }
  return { kind: 'event', event: { triggerEvent, payload: payload.data } }
}
