import { mapEventTypeToMeetingType, meetingTypeRules } from './eventTypes'

import type { EventTypeMapping } from './eventTypes'
import type { CalcomBookingPayload, CalcomWebhookEvent } from './webhookPayload'
import type { Booking } from '@/types/payload-types'

export type BookingData = Omit<Booking, 'id' | 'createdAt' | 'updatedAt'>

export type BookingStatus = Booking['status']

export type PaymentStatus = Booking['paymentStatus']

export type StoredBooking = Pick<Booking, 'id'> & Partial<BookingData>

const finalStatuses: readonly BookingStatus[] = ['cancelled', 'rejected']

const settledPayments: readonly PaymentStatus[] = ['paid', 'refunded']

function text(value: unknown): string | null {
  if (typeof value !== 'string') return null
  const trimmed = value.trim()
  return trimmed || null
}

function responseValue(payload: CalcomBookingPayload, key: string): unknown {
  const entry = payload.responses?.[key]
  if (entry && typeof entry === 'object' && 'value' in entry) return entry.value
  return entry
}

function readName(value: unknown): string | null {
  if (value && typeof value === 'object') {
    const { firstName, lastName } = value as { firstName?: unknown; lastName?: unknown }
    return text([text(firstName), text(lastName)].filter(Boolean).join(' '))
  }
  return text(value)
}

function readAttendeeAddress(payload: CalcomBookingPayload): string | null {
  const location = responseValue(payload, 'location')
  if (location && typeof location === 'object') {
    return text((location as { optionValue?: unknown }).optionValue)
  }
  return null
}

function readMeetingUrl(payload: CalcomBookingPayload): string | null {
  const location = text(payload.location)
  return (
    text(payload.videoCallData?.url) ??
    text(payload.metadata?.videoCallUrl) ??
    (location && /^https?:\/\//i.test(location) ? location : null)
  )
}

function readPlainLocation(payload: CalcomBookingPayload): string | null {
  const location = text(payload.location)
  if (!location || location.startsWith('integrations:')) return null
  return location
}

export function resolveLocation(
  payload: CalcomBookingPayload,
  meetingType: BookingData['meetingType'],
): string | null {
  const meetingUrl = readMeetingUrl(payload)
  const plainLocation = readPlainLocation(payload)
  if (meetingType === 'online') return meetingUrl
  if (meetingType === 'client') return readAttendeeAddress(payload) ?? plainLocation
  return plainLocation ?? meetingUrl
}

export function resolveStatus(
  event: CalcomWebhookEvent,
  current: BookingStatus | null | undefined,
): BookingStatus {
  const { triggerEvent, payload } = event
  const awaitsConfirmation = payload.status?.toUpperCase() === 'PENDING'
  if (triggerEvent === 'BOOKING_CANCELLED') return 'cancelled'
  if (triggerEvent === 'BOOKING_REJECTED') return 'rejected'
  if (current && finalStatuses.includes(current)) return current
  if (triggerEvent === 'BOOKING_REQUESTED') return current === 'confirmed' ? current : 'pending'
  if (triggerEvent === 'BOOKING_RESCHEDULED') return awaitsConfirmation ? 'pending' : 'rescheduled'
  if (triggerEvent === 'BOOKING_PAID' && current) return current
  return awaitsConfirmation ? 'pending' : 'confirmed'
}

export function resolvePaymentStatus(
  event: CalcomWebhookEvent,
  meetingType: BookingData['meetingType'],
  current: PaymentStatus | null | undefined,
): PaymentStatus {
  if (event.triggerEvent === 'BOOKING_PAID' || event.payload.paid === true) return 'paid'
  if (current && settledPayments.includes(current)) return current
  if ((event.payload.price ?? 0) > 0) return 'pending'
  return meetingTypeRules[meetingType].requiresPayment ? 'pending' : 'none'
}

type Compacted<T> = { [K in keyof T]?: NonNullable<T[K]> }

function compact<T extends Record<string, unknown>>(data: T): Compacted<T> {
  return Object.fromEntries(
    Object.entries(data).filter(([, value]) => value !== null && value !== undefined),
  ) as Compacted<T>
}

export function mapWebhookToBooking(
  event: CalcomWebhookEvent,
  current: StoredBooking | null,
  mapping?: EventTypeMapping,
): Partial<BookingData> {
  const { payload } = event
  const attendee = payload.attendees?.[0]
  const eventTypeSlug = text(payload.type) ?? text(payload.eventTypeSlug) ?? current?.eventTypeSlug
  const meetingType = eventTypeSlug
    ? mapEventTypeToMeetingType(eventTypeSlug, mapping)
    : (current?.meetingType ?? 'external')

  return compact({
    calUid: payload.uid,
    startAt: text(payload.startTime),
    endAt: text(payload.endTime),
    clientName: readName(responseValue(payload, 'name')) ?? text(attendee?.name),
    clientEmail: text(responseValue(payload, 'email')) ?? text(attendee?.email),
    clientPhone:
      text(responseValue(payload, 'attendeePhoneNumber')) ??
      text(responseValue(payload, 'phone')) ??
      text(attendee?.phoneNumber),
    description: text(responseValue(payload, 'notes')) ?? text(payload.additionalNotes),
    meetingType,
    eventTypeSlug,
    location: resolveLocation(payload, meetingType),
    paymentStatus: resolvePaymentStatus(event, meetingType, current?.paymentStatus),
    status: resolveStatus(event, current?.status),
  })
}

export function hasRequiredBookingData(data: Partial<BookingData>): data is BookingData {
  return Boolean(
    data.calUid && data.startAt && data.clientName && data.clientEmail && data.meetingType,
  )
}
