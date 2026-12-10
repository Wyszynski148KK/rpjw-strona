import type { SettingsTokenValues } from '@/lib/utils/settingsTokens'
import type { OfficeContact } from '@/types/layout'

export type MapLocation = {
  latitude: number
  longitude: number
}

export type SiteContext = {
  contact: OfficeContact
  map: MapLocation | null
  mapEmbedUrl: string | null
  googleProfileUrl: string | null
  tokens: SettingsTokenValues
}
