import { mapWebhookToBooking } from './mapBooking'
import { parseCalcomWebhook } from './webhookPayload'
import { loadCalcomFixture } from '../../../tests/fixtures/calcom'

import type { StoredBooking } from './mapBooking'
import type { CalcomWebhookEvent } from './webhookPayload'
import type { CalcomFixtureName } from '../../../tests/fixtures/calcom'

function fixtureEvent(name: CalcomFixtureName): CalcomWebhookEvent {
  const parsed = parseCalcomWebhook(loadCalcomFixture(name))
  if (parsed.kind !== 'event') throw new Error(`Fixture ${name} nie jest obsługiwanym zdarzeniem`)
  return parsed.event
}

describe('parseCalcomWebhook', () => {
  it('rozpoznaje obsługiwane zdarzenia, pomija PING i odrzuca niepoprawne dane', () => {
    expect(parseCalcomWebhook(loadCalcomFixture('booking-created-online')).kind).toBe('event')
    expect(parseCalcomWebhook(loadCalcomFixture('ping'))).toEqual({
      kind: 'ignored',
      triggerEvent: 'PING',
    })
    expect(parseCalcomWebhook({ payload: {} }).kind).toBe('invalid')
    expect(parseCalcomWebhook({ triggerEvent: 'BOOKING_CREATED', payload: {} }).kind).toBe(
      'invalid',
    )
  })
})

describe('mapWebhookToBooking – typy wydarzeń', () => {
  it('konsultacja online: link Meet, telefon, opis sprawy, płatność oczekuje', () => {
    expect(mapWebhookToBooking(fixtureEvent('booking-created-online'), null)).toEqual({
      calUid: 'uid-online-1',
      startAt: '2027-01-11T09:00:00.000Z',
      endAt: '2027-01-11T10:00:00.000Z',
      clientName: 'Anna Testowa',
      clientEmail: 'anna@example.com',
      clientPhone: '+48500600700',
      description: 'Sprawa: kredyty frankowe',
      meetingType: 'online',
      eventTypeSlug: 'konsultacja-online',
      location: 'https://meet.google.com/abc-defg-hij',
      paymentStatus: 'pending',
      status: 'confirmed',
    })
  })

  it('konsultacja w kancelarii: adres kancelarii, imię z pól firstName/lastName, opłacona', () => {
    expect(mapWebhookToBooking(fixtureEvent('booking-created-office'), null)).toMatchObject({
      clientName: 'Jan Przykładowy',
      clientPhone: '+48 600 700 800',
      meetingType: 'office',
      location: 'ul. Przykładowa 1, 40-000 Katowice',
      paymentStatus: 'paid',
      status: 'confirmed',
    })
  })

  it('spotkanie u klienta (BOOKING_REQUESTED): adres podany przez klienta, Do zatwierdzenia, bez płatności', () => {
    expect(mapWebhookToBooking(fixtureEvent('booking-requested-client'), null)).toMatchObject({
      meetingType: 'client',
      location: 'ul. Klienta 5, 41-200 Sosnowiec',
      paymentStatus: 'none',
      status: 'pending',
    })
  })

  it('spotkanie zewnętrzne (BOOKING_REQUESTED): Do zatwierdzenia, telefon z danych uczestnika', () => {
    const data = mapWebhookToBooking(fixtureEvent('booking-requested-external'), null)
    expect(data).toMatchObject({
      meetingType: 'external',
      clientPhone: '+48 700 800 900',
      paymentStatus: 'none',
      status: 'pending',
    })
    expect(data.location).toBeUndefined()
  })
})

describe('mapWebhookToBooking – zdarzenia', () => {
  const pendingClient: StoredBooking = {
    id: 1,
    calUid: 'uid-client-1',
    meetingType: 'client',
    status: 'pending',
    paymentStatus: 'none',
  }

  it('BOOKING_CREATED po zatwierdzeniu zmienia Do zatwierdzenia na Potwierdzone', () => {
    const event = fixtureEvent('booking-created-external')
    expect(mapWebhookToBooking(event, { ...pendingClient, meetingType: 'external' })).toMatchObject(
      { status: 'confirmed', location: 'https://meet.google.com/xyz-abcd-efg' },
    )
  })

  it('BOOKING_REQUESTED nie cofa rezerwacji zatwierdzonej w panelu', () => {
    const event = fixtureEvent('booking-requested-client')
    expect(mapWebhookToBooking(event, { ...pendingClient, status: 'confirmed' }).status).toBe(
      'confirmed',
    )
  })

  it('BOOKING_PAID oznacza płatność jako opłaconą bez zmiany statusu', () => {
    const current: StoredBooking = { id: 2, status: 'confirmed', paymentStatus: 'pending' }
    expect(mapWebhookToBooking(fixtureEvent('booking-paid-online'), current)).toMatchObject({
      paymentStatus: 'paid',
      status: 'confirmed',
    })
  })

  it('BOOKING_RESCHEDULED ustawia nowy termin, nowy uid i status Zmieniony termin', () => {
    const current: StoredBooking = {
      id: 3,
      calUid: 'uid-office-1',
      status: 'confirmed',
      paymentStatus: 'paid',
    }
    expect(mapWebhookToBooking(fixtureEvent('booking-rescheduled-office'), current)).toMatchObject({
      calUid: 'uid-office-2',
      startAt: '2027-01-14T11:00:00.000Z',
      status: 'rescheduled',
      paymentStatus: 'paid',
    })
  })

  it('BOOKING_CANCELLED i BOOKING_REJECTED kończą rezerwację', () => {
    expect(mapWebhookToBooking(fixtureEvent('booking-cancelled-online'), null).status).toBe(
      'cancelled',
    )
    expect(mapWebhookToBooking(fixtureEvent('booking-rejected-client'), pendingClient).status).toBe(
      'rejected',
    )
  })

  it('spóźnione BOOKING_CREATED lub BOOKING_PAID nie przywraca anulowanej rezerwacji', () => {
    const cancelled: StoredBooking = { id: 4, status: 'cancelled', paymentStatus: 'paid' }
    expect(mapWebhookToBooking(fixtureEvent('booking-created-online'), cancelled).status).toBe(
      'cancelled',
    )
    expect(mapWebhookToBooking(fixtureEvent('booking-paid-online'), cancelled).status).toBe(
      'cancelled',
    )
  })
})
