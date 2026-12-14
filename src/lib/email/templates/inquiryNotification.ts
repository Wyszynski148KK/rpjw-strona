import { formatPhone, toMailtoHref, toTelHref } from '@/lib/utils/contact'

import { emailDocument } from './layout'
import {
  emailButtons,
  emailFields,
  emailMessage,
  emailRule,
  emailTitle,
  sectionHeading,
  textFields,
} from './parts'

import type { EmailContent } from './layout'
import type { EmailField } from './parts'

export type InquiryNotificationData = {
  name: string
  email: string
  phone?: string | null
  topic?: string | null
  message: string
  sourceLabel: string
  consentText: string
  consentAt: string
  adminUrl: string
}

export const defaultReplyTopic = 'Wiadomość ze strony'

const timestampFormatter = new Intl.DateTimeFormat('pl-PL', {
  dateStyle: 'long',
  timeStyle: 'medium',
  timeZone: 'Europe/Warsaw',
})

export function formatConsentDate(consentAt: string): string {
  return timestampFormatter.format(new Date(consentAt))
}

export function replyMailtoHref(data: Pick<InquiryNotificationData, 'email' | 'topic'>): string {
  return toMailtoHref(data.email, `Re: ${data.topic || defaultReplyTopic}`)
}

function contactFields(data: InquiryNotificationData): EmailField[] {
  const fields: EmailField[] = [
    { label: 'Imię i nazwisko', value: data.name },
    { label: 'E-mail', value: data.email, href: toMailtoHref(data.email) },
  ]
  if (data.phone) {
    fields.push({ label: 'Telefon', value: formatPhone(data.phone), href: toTelHref(data.phone) })
  }
  if (data.topic) fields.push({ label: 'Temat sprawy', value: data.topic })
  return fields
}

function recordFields(data: InquiryNotificationData): EmailField[] {
  return [
    { label: 'Źródło', value: data.sourceLabel },
    { label: 'Data zgody', value: formatConsentDate(data.consentAt) },
    { label: 'Treść zgody RODO', value: data.consentText },
  ]
}

export function inquiryNotificationEmail(data: InquiryNotificationData): EmailContent {
  const subject = `Nowe zapytanie ze strony: ${data.topic || data.sourceLabel}`
  const buttons = [
    { label: 'Odpowiedz klientowi', href: replyMailtoHref(data) },
    { label: 'Otwórz zapytanie w panelu', href: data.adminUrl, variant: 'secondary' as const },
  ]
  const html = emailDocument({
    title: subject,
    preheader: `${data.name}: ${data.message.slice(0, 120)}`,
    body: [
      emailTitle('Nowe zapytanie ze strony'),
      emailButtons(buttons),
      emailFields(contactFields(data)),
      sectionHeading('Treść wiadomości'),
      emailMessage(data.message),
      emailRule(),
      sectionHeading('Dane do ewidencji'),
      emailFields(recordFields(data), 'small'),
    ].join('\n'),
  })
  const text = [
    'Nowe zapytanie ze strony',
    '',
    ...textFields(contactFields(data)),
    '',
    'Treść wiadomości:',
    data.message,
    '',
    `Odpowiedz klientowi: ${data.email}`,
    `Otwórz zapytanie w panelu: ${data.adminUrl}`,
    '',
    '-- Dane do ewidencji --',
    ...textFields(recordFields(data)),
  ].join('\n')
  return { subject, html, text }
}
