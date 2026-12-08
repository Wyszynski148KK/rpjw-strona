import { mapEventTypeToMeetingType } from './meetingType'

describe('mapEventTypeToMeetingType', () => {
  it('rozpoznaje typy wydarzeń skonfigurowane w zmiennych środowiskowych', () => {
    const mapping = { online: 'konsultacja-a', office: 'konsultacja-b', client: 'konsultacja-c' }
    expect(mapEventTypeToMeetingType('konsultacja-a', mapping)).toBe('online')
    expect(mapEventTypeToMeetingType('konsultacja-b', mapping)).toBe('office')
    expect(mapEventTypeToMeetingType('konsultacja-c', mapping)).toBe('client')
  })

  it('rozpoznaje rodzaj spotkania po słowach w slugu', () => {
    expect(mapEventTypeToMeetingType('konsultacja-online', {})).toBe('online')
    expect(mapEventTypeToMeetingType('konsultacja-w-kancelarii', {})).toBe('office')
    expect(mapEventTypeToMeetingType('spotkanie-u-klienta', {})).toBe('client')
  })

  it('nieznany lub pusty typ traktuje jako zewnętrzny', () => {
    expect(mapEventTypeToMeetingType('webinar', {})).toBe('external')
    expect(mapEventTypeToMeetingType(null, {})).toBe('external')
  })
})
