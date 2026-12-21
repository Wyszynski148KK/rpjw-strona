import type { Booking, Inquiry, User } from '@/types/payload-types'

export type PillTone = 'ok' | 'wait' | 'new' | 'off' | 'bad'

export type PillStatus = { label: string; tone: PillTone }

export type PublicationStatus = 'published' | 'draft' | 'scheduled' | 'changed'

export const inquiryStatuses: Record<Inquiry['status'], PillStatus> = {
  new: { label: 'Nowe', tone: 'new' },
  read: { label: 'Przeczytane', tone: 'wait' },
  answered: { label: 'Odpowiedziane', tone: 'ok' },
}

export const paymentStatuses: Record<Booking['paymentStatus'], PillStatus> = {
  paid: { label: 'Opłacona', tone: 'ok' },
  pending: { label: 'Oczekuje', tone: 'wait' },
  none: { label: 'Bez płatności', tone: 'off' },
  refunded: { label: 'Zwrócona', tone: 'off' },
}

export const bookingStatuses: Record<Booking['status'], PillStatus> = {
  confirmed: { label: 'Potwierdzone', tone: 'ok' },
  pending: { label: 'Do zatwierdzenia', tone: 'wait' },
  cancelled: { label: 'Anulowane', tone: 'bad' },
  rescheduled: { label: 'Zmieniony termin', tone: 'new' },
  rejected: { label: 'Odrzucone', tone: 'bad' },
}

export const meetingTypeLabels: Record<Booking['meetingType'], string> = {
  online: 'Online',
  office: 'W kancelarii',
  client: 'U klienta',
  external: 'Zewnętrzne',
}

export const publicationStatuses: Record<PublicationStatus, PillStatus> = {
  published: { label: 'Opublikowany', tone: 'ok' },
  changed: { label: 'Opublikowany – zmiany w szkicu', tone: 'new' },
  draft: { label: 'Szkic', tone: 'wait' },
  scheduled: { label: 'Zaplanowany', tone: 'new' },
}

export const pageStatuses: Record<'published' | 'draft' | 'changed', PillStatus> = {
  published: { label: 'Opublikowana', tone: 'ok' },
  changed: { label: 'Opublikowana – zmiany w szkicu', tone: 'new' },
  draft: { label: 'Szkic', tone: 'wait' },
}

export const userRoleStatuses: Record<User['role'], PillStatus> = {
  admin: { label: 'Administrator', tone: 'ok' },
  developer: { label: 'Deweloper', tone: 'off' },
}
