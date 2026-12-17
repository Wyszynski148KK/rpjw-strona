import { hasRequiredBookingData, mapWebhookToBooking } from './mapBooking'

import type { EventTypeMapping } from './eventTypes'
import type { BookingData, StoredBooking } from './mapBooking'
import type { CalcomWebhookEvent } from './webhookPayload'

export type BookingStore = {
  findByUid: (uid: string) => Promise<StoredBooking | null>
  create: (data: BookingData) => Promise<StoredBooking>
  update: (id: StoredBooking['id'], data: Partial<BookingData>) => Promise<StoredBooking>
}

export type WebhookOutcome = 'created' | 'updated' | 'unchanged' | 'skipped'

function changedFields(current: StoredBooking, next: Partial<BookingData>): Partial<BookingData> {
  return Object.fromEntries(
    Object.entries(next).filter(([key, value]) => {
      const existing = current[key as keyof StoredBooking]
      if (key === 'startAt' || key === 'endAt') {
        return (
          !existing || new Date(String(existing)).getTime() !== new Date(String(value)).getTime()
        )
      }
      return existing !== value
    }),
  ) as Partial<BookingData>
}

async function findCurrent(
  store: BookingStore,
  event: CalcomWebhookEvent,
): Promise<StoredBooking | null> {
  const byUid = await store.findByUid(event.payload.uid)
  if (byUid || event.triggerEvent !== 'BOOKING_RESCHEDULED') return byUid
  const previousUid = event.payload.rescheduleUid ?? event.payload.fromReschedule
  return previousUid ? store.findByUid(previousUid) : null
}

export async function applyCalcomWebhook(
  store: BookingStore,
  event: CalcomWebhookEvent,
  mapping?: EventTypeMapping,
): Promise<WebhookOutcome> {
  const current = await findCurrent(store, event)
  if (!current) return createBooking(store, event, mapping)
  return updateBooking(store, event, current, mapping)
}

async function createBooking(
  store: BookingStore,
  event: CalcomWebhookEvent,
  mapping?: EventTypeMapping,
): Promise<WebhookOutcome> {
  const next = mapWebhookToBooking(event, null, mapping)
  if (!hasRequiredBookingData(next)) return 'skipped'
  try {
    await store.create(next)
    return 'created'
  } catch (error) {
    const createdMeanwhile = await store.findByUid(event.payload.uid)
    if (!createdMeanwhile) throw error
    return updateBooking(store, event, createdMeanwhile, mapping)
  }
}

async function updateBooking(
  store: BookingStore,
  event: CalcomWebhookEvent,
  current: StoredBooking,
  mapping?: EventTypeMapping,
): Promise<WebhookOutcome> {
  const next = mapWebhookToBooking(event, current, mapping)
  const changes = changedFields(current, next)
  if (Object.keys(changes).length === 0) return 'unchanged'
  await store.update(current.id, changes)
  return 'updated'
}
