import { getEventTypeMapping, mapEventTypeToMeetingType, meetingTypeRules } from './eventTypes'

describe('mapEventTypeToMeetingType', () => {
  it('rozpoznaje typy wydarzeń skonfigurowane w zmiennych środowiskowych', () => {
    const mapping = {
      online: 'konsultacja-a',
      office: 'konsultacja-b',
      client: 'konsultacja-c',
      external: 'konsultacja-d',
    }
    expect(mapEventTypeToMeetingType('konsultacja-a', mapping)).toBe('online')
    expect(mapEventTypeToMeetingType('konsultacja-b', mapping)).toBe('office')
    expect(mapEventTypeToMeetingType('konsultacja-c', mapping)).toBe('client')
    expect(mapEventTypeToMeetingType('konsultacja-d', mapping)).toBe('external')
  })

  it('domyślnie zna slugi czterech typów wydarzeń kancelarii', () => {
    const mapping = getEventTypeMapping()
    expect(mapEventTypeToMeetingType('konsultacja-online', mapping)).toBe('online')
    expect(mapEventTypeToMeetingType('konsultacja-w-kancelarii', mapping)).toBe('office')
    expect(mapEventTypeToMeetingType('spotkanie-w-miejscu-ktore-wskazesz', mapping)).toBe('client')
    expect(mapEventTypeToMeetingType('spotkanie-zewnetrzne', mapping)).toBe('external')
  })

  it('rozpoznaje rodzaj spotkania po słowach w slugu', () => {
    expect(mapEventTypeToMeetingType('porada-online', {})).toBe('online')
    expect(mapEventTypeToMeetingType('porada-w-kancelarii', {})).toBe('office')
    expect(mapEventTypeToMeetingType('spotkanie-u-klienta', {})).toBe('client')
  })

  it('nieznany lub pusty typ traktuje jako zewnętrzny', () => {
    expect(mapEventTypeToMeetingType('webinar', {})).toBe('external')
    expect(mapEventTypeToMeetingType(null, {})).toBe('external')
  })
})

describe('meetingTypeRules', () => {
  it('płatne są tylko konsultacje online i w kancelarii', () => {
    expect(meetingTypeRules.online.requiresPayment).toBe(true)
    expect(meetingTypeRules.office.requiresPayment).toBe(true)
    expect(meetingTypeRules.client.requiresPayment).toBe(false)
    expect(meetingTypeRules.external.requiresPayment).toBe(false)
  })

  it('spotkania u klienta i zewnętrzne wymagają potwierdzenia, zewnętrzne są ukryte', () => {
    expect(meetingTypeRules.client.requiresConfirmation).toBe(true)
    expect(meetingTypeRules.external.requiresConfirmation).toBe(true)
    expect(meetingTypeRules.external.visibleOnProfile).toBe(false)
  })
})
