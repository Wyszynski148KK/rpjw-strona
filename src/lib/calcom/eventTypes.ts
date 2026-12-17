import { calcomDefaults } from '@/config/calcom'

export const meetingTypes = ['online', 'office', 'client', 'external'] as const

export type MeetingType = (typeof meetingTypes)[number]

export type EventTypeMapping = Partial<Record<MeetingType, string>>

export type MeetingTypeRules = {
  requiresPayment: boolean
  requiresConfirmation: boolean
  visibleOnProfile: boolean
}

export const meetingTypeRules: Record<MeetingType, MeetingTypeRules> = {
  online: { requiresPayment: true, requiresConfirmation: false, visibleOnProfile: true },
  office: { requiresPayment: true, requiresConfirmation: false, visibleOnProfile: true },
  client: { requiresPayment: false, requiresConfirmation: true, visibleOnProfile: true },
  external: { requiresPayment: false, requiresConfirmation: true, visibleOnProfile: false },
}

export function getEventTypeMapping(): EventTypeMapping {
  return {
    online: process.env.NEXT_PUBLIC_CALCOM_EVENT_ONLINE || calcomDefaults.eventOnline,
    office: process.env.NEXT_PUBLIC_CALCOM_EVENT_OFFICE || calcomDefaults.eventOffice,
    client: process.env.NEXT_PUBLIC_CALCOM_EVENT_CLIENT_PLACE || calcomDefaults.eventClientPlace,
    external: process.env.CALCOM_EVENT_EXTERNAL || calcomDefaults.eventExternal,
  }
}

const keywordRules: [RegExp, MeetingType][] = [
  [/online|meet|wideo|video/, 'online'],
  [/kancelari|office|stacjonarn/, 'office'],
  [/u-klienta|klient|client|wskazesz|dojazd|wyjazd/, 'client'],
]

export function mapEventTypeToMeetingType(
  eventTypeSlug: string | null | undefined,
  mapping: EventTypeMapping = getEventTypeMapping(),
): MeetingType {
  if (!eventTypeSlug) return 'external'
  const slug = eventTypeSlug.toLowerCase()
  const configured = meetingTypes.find((type) => mapping[type]?.toLowerCase() === slug)
  if (configured) return configured
  return keywordRules.find(([pattern]) => pattern.test(slug))?.[1] ?? 'external'
}
