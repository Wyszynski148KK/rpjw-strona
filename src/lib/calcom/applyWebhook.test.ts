import { applyCalcomWebhook } from './applyWebhook'
import { hasRequiredBookingData, mapWebhookToBooking } from './mapBooking'
import { parseCalcomWebhook } from './webhookPayload'
import { loadCalcomFixture } from '../../../tests/fixtures/calcom'

import type { BookingStore } from './applyWebhook'
import type { StoredBooking } from './mapBooking'
import type { CalcomWebhookEvent } from './webhookPayload'
import type { CalcomFixtureName } from '../../../tests/fixtures/calcom'

function fixtureEvent(name: CalcomFixtureName): CalcomWebhookEvent {
  const parsed = parseCalcomWebhook(loadCalcomFixture(name))
  if (parsed.kind !== 'event') throw new Error(`Fixture ${name} nie jest obsługiwanym zdarzeniem`)
  return parsed.event
}

function memoryStore() {
  const records: StoredBooking[] = []
  let nextId = 1
  const store: BookingStore = {
    findByUid: async (uid) => records.find((record) => record.calUid === uid) ?? null,
    create: vi.fn(async (data) => {
      if (records.some((record) => record.calUid === data.calUid)) throw new Error('duplicate')
      const record = { ...data, id: nextId++ }
      records.push(record)
      return record
    }),
    update: vi.fn(async (id, data) => {
      const record = records.find((item) => item.id === id)
      if (!record) throw new Error('not found')
      Object.assign(record, data)
      return record
    }),
  }
  return { store, records }
}

describe('applyCalcomWebhook – idempotencja', () => {
  it('ponowne doręczenie tego samego zdarzenia nie tworzy duplikatu ani zmian', async () => {
    const { store, records } = memoryStore()
    const event = fixtureEvent('booking-created-online')
    expect(await applyCalcomWebhook(store, event)).toBe('created')
    expect(await applyCalcomWebhook(store, event)).toBe('unchanged')
    expect(await applyCalcomWebhook(store, event)).toBe('unchanged')
    expect(records).toHaveLength(1)
    expect(store.update).not.toHaveBeenCalled()
  })

  it('kolejne zdarzenia aktualizują ten sam rekord po uid', async () => {
    const { store, records } = memoryStore()
    await applyCalcomWebhook(store, fixtureEvent('booking-created-online'))
    expect(await applyCalcomWebhook(store, fixtureEvent('booking-paid-online'))).toBe('updated')
    expect(await applyCalcomWebhook(store, fixtureEvent('booking-paid-online'))).toBe('unchanged')
    expect(await applyCalcomWebhook(store, fixtureEvent('booking-cancelled-online'))).toBe(
      'updated',
    )
    expect(records).toHaveLength(1)
    expect(records[0]).toMatchObject({ paymentStatus: 'paid', status: 'cancelled' })
  })

  it('zmiana terminu przenosi istniejący rekord na nowy uid', async () => {
    const { store, records } = memoryStore()
    await applyCalcomWebhook(store, fixtureEvent('booking-created-office'))
    expect(await applyCalcomWebhook(store, fixtureEvent('booking-rescheduled-office'))).toBe(
      'updated',
    )
    expect(await applyCalcomWebhook(store, fixtureEvent('booking-rescheduled-office'))).toBe(
      'unchanged',
    )
    expect(records).toHaveLength(1)
    expect(records[0]).toMatchObject({ calUid: 'uid-office-2', status: 'rescheduled' })
  })

  it('spotkanie do zatwierdzenia: BOOKING_REQUESTED, a po zatwierdzeniu BOOKING_CREATED', async () => {
    const { store, records } = memoryStore()
    expect(await applyCalcomWebhook(store, fixtureEvent('booking-requested-external'))).toBe(
      'created',
    )
    expect(records[0].status).toBe('pending')
    await applyCalcomWebhook(store, fixtureEvent('booking-created-external'))
    expect(records[0].status).toBe('confirmed')
  })

  it('pomija zdarzenie bez danych potrzebnych do utworzenia rezerwacji', async () => {
    const { store, records } = memoryStore()
    const event = fixtureEvent('booking-rejected-client')
    const withoutStart = { ...event, payload: { ...event.payload, startTime: null } }
    expect(await applyCalcomWebhook(store, withoutStart)).toBe('skipped')
    expect(records).toHaveLength(0)
  })

  it('równoległe doręczenie: konflikt unikalnego uid kończy się aktualizacją', async () => {
    const { store, records } = memoryStore()
    const event = fixtureEvent('booking-created-online')
    const racingStore: BookingStore = {
      ...store,
      findByUid: vi
        .fn<BookingStore['findByUid']>()
        .mockResolvedValueOnce(null)
        .mockImplementation(store.findByUid),
    }
    await store.create({ ...mappedForCreate(event), status: 'pending' })
    expect(await applyCalcomWebhook(racingStore, event)).toBe('updated')
    expect(records).toHaveLength(1)
    expect(records[0].status).toBe('confirmed')
  })
})

function mappedForCreate(event: CalcomWebhookEvent) {
  const data = mapWebhookToBooking(event, null)
  if (!hasRequiredBookingData(data)) throw new Error('brak danych')
  return data
}
