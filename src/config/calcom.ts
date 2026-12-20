export const calcomDefaults = {
  username: 'rprjerzywyszynski',
  eventOnline: 'konsultacja-online',
  eventOffice: 'konsultacja-w-kancelarii',
  eventClientPlace: 'spotkanie-w-miejscu-ktore-wskazesz',
  eventExternal: 'spotkanie-zewnetrzne',
} as const

export const calcomOrigin = 'https://cal.com'

export const calcomAppUrl = 'https://app.cal.com'

export const calcomEmbedJsUrl = `${calcomAppUrl}/embed/embed.js`

export const calcomApiUrl = 'https://api.cal.com/v2'

export const calcomApiVersion = '2024-08-13'

export const calcomUnconfirmedBookingsUrl = `${calcomAppUrl}/bookings/unconfirmed`

export const calcomUpcomingBookingsUrl = `${calcomAppUrl}/bookings/upcoming`

export const calcomEmbedTheme = {
  brandColor: '#CBA36D',
  brandText: '#131313',
  layout: 'month_view',
  theme: 'light',
  language: 'pl',
  timeZone: 'Europe/Warsaw',
} as const

export const calcomDesignTokens = {
  gold: { token: '--color-gold', value: '#cba36d' },
  goldEmphasis: { token: '--color-gold-2', value: '#e2ac6b' },
  ink: { token: '--color-ink', value: '#131313' },
  white: { token: '--color-white', value: '#fff' },
  paper: { token: '--color-paper', value: '#f5f3ee' },
  hover: { token: '--color-hover', value: '#f6ecc9' },
  hoverLine: { token: '--color-hover-line', value: '#c9a227' },
  line: { token: '--color-line', value: '#e3dfd6' },
  lineInput: { token: '--color-line-input', value: '#cfcac0' },
  bodySoft: { token: '--color-body-soft', value: '#3a3d44' },
  muted: { token: '--color-muted', value: '#5b5f68' },
  disabled: { token: '--color-disabled', value: '#8c8888' },
  radius: { token: '--radius-sm', value: '2px' },
} as const

export const calcomEmbedLoadTimeoutMs = 15_000

export function getCalcomUsername(): string {
  return process.env.NEXT_PUBLIC_CALCOM_USERNAME || calcomDefaults.username
}

export function getCalcomProfileUrl(): string {
  return `${calcomOrigin}/${getCalcomUsername()}`
}
