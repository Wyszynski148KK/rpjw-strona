export const meetingTypes = ['online', 'office', 'client', 'external'] as const

export type MeetingType = (typeof meetingTypes)[number]

type EventTypeMapping = {
  online?: string
  office?: string
  client?: string
}

export function getEventTypeMapping(): EventTypeMapping {
  return {
    online: process.env.NEXT_PUBLIC_CALCOM_EVENT_ONLINE || undefined,
    office: process.env.NEXT_PUBLIC_CALCOM_EVENT_OFFICE || undefined,
    client: process.env.CALCOM_EVENT_CLIENT || undefined,
  }
}

const keywordRules: [RegExp, MeetingType][] = [
  [/online|meet|wideo|video/, 'online'],
  [/kancelari|office|stacjonarn/, 'office'],
  [/u-klienta|klient|client|dojazd|wyjazd/, 'client'],
]

export function mapEventTypeToMeetingType(
  eventTypeSlug: string | null | undefined,
  mapping: EventTypeMapping = getEventTypeMapping(),
): MeetingType {
  if (!eventTypeSlug) return 'external'
  const slug = eventTypeSlug.toLowerCase()
  if (mapping.online && slug === mapping.online.toLowerCase()) return 'online'
  if (mapping.office && slug === mapping.office.toLowerCase()) return 'office'
  if (mapping.client && slug === mapping.client.toLowerCase()) return 'client'
  return keywordRules.find(([pattern]) => pattern.test(slug))?.[1] ?? 'external'
}
