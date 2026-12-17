import { signCalcomPayload } from '@/lib/calcom/webhookSignature'
import {
  confirmFailedMessage,
  handleConfirmBooking,
} from '@/payload/endpoints/bookings/confirmBooking'
import { handleCalcomWebhook } from '@/payload/endpoints/webhooks/calcom'

import { getTestPayload } from './getTestPayload'
import { readCalcomFixture } from '../fixtures/calcom'

import type { Booking } from '@/types/payload-types'
import type { Payload, PayloadRequest } from 'payload'

const webhookSecret = 'sekret-webhooka-integracyjny'
const fullAccessUser = { id: 1, collection: 'users', role: 'admin', email: 'admin@example.com' }
const userWithoutRole = { id: 2, collection: 'users', role: null, email: 'bez-roli@example.com' }

let payload: Payload
let sequence = 0
const calcomFetch = vi.fn<typeof fetch>()

function calcomApiCalls() {
  return calcomFetch.mock.calls.filter(([url]) => String(url).startsWith('https://api.cal.com/'))
}

function mockCalcomApi(response: Response) {
  calcomFetch.mockImplementation(async (url) =>
    String(url).startsWith('https://api.cal.com/') ? response : new Response(null, { status: 204 }),
  )
}

function confirmRequest(id: number | string, user: unknown): PayloadRequest {
  return { payload, user, routeParams: { id: String(id) } } as unknown as PayloadRequest
}

function webhookRequest(body: string, signature: string | null): PayloadRequest {
  const headers = new Headers(signature ? { 'x-cal-signature-256': signature } : {})
  return { payload, headers, text: async () => body } as unknown as PayloadRequest
}

async function createBooking(status: Booking['status']): Promise<Booking> {
  sequence += 1
  return payload.create({
    collection: 'bookings',
    data: {
      calUid: `integracja-${Date.now()}-${sequence}`,
      startAt: '2027-02-01T09:00:00.000Z',
      clientName: 'Klient Testowy',
      clientEmail: 'klient@example.com',
      meetingType: 'client',
      paymentStatus: 'none',
      status,
    },
  })
}

async function bookingByUid(uid: string): Promise<Booking[]> {
  const { docs } = await payload.find({
    collection: 'bookings',
    where: { calUid: { equals: uid } },
  })
  return docs
}

beforeAll(async () => {
  payload = await getTestPayload()
})

beforeEach(() => {
  calcomFetch.mockReset()
  mockCalcomApi(Response.json({ status: 'success' }))
  vi.stubGlobal('fetch', calcomFetch)
  vi.stubEnv('CALCOM_API_KEY', 'cal_test_klucz')
  vi.stubEnv('CALCOM_WEBHOOK_SECRET', webhookSecret)
})

afterEach(() => {
  vi.unstubAllGlobals()
  vi.unstubAllEnvs()
})

describe('POST /api/bookings/:id/confirm', () => {
  it('401 dla niezalogowanego i 403 dla konta bez roli – bez wywołania Cal.com', async () => {
    const booking = await createBooking('pending')
    expect((await handleConfirmBooking(confirmRequest(booking.id, null))).status).toBe(401)
    expect((await handleConfirmBooking(confirmRequest(booking.id, userWithoutRole))).status).toBe(
      403,
    )
    expect(calcomApiCalls()).toHaveLength(0)
  })

  it('404 dla nieistniejącej rezerwacji i 409 dla rezerwacji już potwierdzonej', async () => {
    expect((await handleConfirmBooking(confirmRequest(999_999, fullAccessUser))).status).toBe(404)
    const confirmed = await createBooking('confirmed')
    expect((await handleConfirmBooking(confirmRequest(confirmed.id, fullAccessUser))).status).toBe(
      409,
    )
    expect(calcomApiCalls()).toHaveLength(0)
  })

  it('sukces API Cal.com zmienia status na Potwierdzone', async () => {
    const booking = await createBooking('pending')
    const response = await handleConfirmBooking(confirmRequest(booking.id, fullAccessUser))
    expect(response.status).toBe(200)
    const [url, init] = calcomApiCalls()[0]
    expect(url).toBe(`https://api.cal.com/v2/bookings/${booking.calUid}/confirm`)
    expect(init?.headers).toMatchObject({ Authorization: 'Bearer cal_test_klucz' })
    const saved = await payload.findByID({ collection: 'bookings', id: booking.id })
    expect(saved.status).toBe('confirmed')
  })

  it('błąd API Cal.com: przyjazny komunikat, link do Cal.com, status bez zmian', async () => {
    mockCalcomApi(Response.json({ error: 'Forbidden' }, { status: 403 }))
    const booking = await createBooking('pending')
    const response = await handleConfirmBooking(confirmRequest(booking.id, fullAccessUser))
    expect(response.status).toBe(502)
    expect(await response.json()).toEqual({
      error: confirmFailedMessage,
      calcomUrl: 'https://app.cal.com/bookings/unconfirmed',
    })
    const saved = await payload.findByID({ collection: 'bookings', id: booking.id })
    expect(saved.status).toBe('pending')
  })
})

describe('POST /api/webhooks/calcom', () => {
  it('odrzuca brak i błędny podpis', async () => {
    const body = readCalcomFixture('booking-requested-external')
    expect((await handleCalcomWebhook(webhookRequest(body, null))).status).toBe(401)
    expect((await handleCalcomWebhook(webhookRequest(body, 'f'.repeat(64)))).status).toBe(401)
    expect(await bookingByUid('uid-external-1')).toHaveLength(0)
  })

  it('zapisuje rezerwację do zatwierdzenia raz, mimo ponownego doręczenia', async () => {
    const body = readCalcomFixture('booking-requested-client')
    const signature = signCalcomPayload(body, webhookSecret)
    const first = await handleCalcomWebhook(webhookRequest(body, signature))
    const second = await handleCalcomWebhook(webhookRequest(body, signature))
    expect(await first.json()).toMatchObject({ status: 'created' })
    expect(await second.json()).toMatchObject({ status: 'unchanged' })
    const docs = await bookingByUid('uid-client-1')
    expect(docs).toHaveLength(1)
    expect(docs[0]).toMatchObject({
      status: 'pending',
      meetingType: 'client',
      location: 'ul. Klienta 5, 41-200 Sosnowiec',
    })
  })

  it('pomija zdarzenie PING', async () => {
    const body = readCalcomFixture('ping')
    const response = await handleCalcomWebhook(
      webhookRequest(body, signCalcomPayload(body, webhookSecret)),
    )
    expect(await response.json()).toMatchObject({ status: 'ignored' })
  })
})
