import { formatPhone, toMailtoHref, toTelHref } from '@/lib/utils/contact'

import { emailDocument, escapeHtml } from './layout'
import {
  emailFields,
  emailLink,
  emailMessage,
  emailParagraph,
  emailRule,
  emailTitle,
  sectionHeading,
  textFields,
} from './parts'

import type { EmailContent } from './layout'
import type { EmailField } from './parts'
import type { OfficeContact } from '@/types/layout'

export type InquiryAutoReplyData = {
  contact: OfficeContact
  siteUrl: string
  topic?: string | null
  message: string
}

export const autoReplyTitle = 'Dziękuję za wiadomość'

export const autoReplyLabels = {
  copy: 'Twoja wiadomość',
  contact: 'Dane kontaktowe kancelarii',
  urgent: 'Potrzebujesz pomocy od razu? Zadzwoń:',
} as const

export function autoReplySubject(contact: Pick<OfficeContact, 'officeName'>): string {
  return contact.officeName
    ? `Otrzymałem Twoją wiadomość – ${contact.officeName}`
    : 'Otrzymałem Twoją wiadomość'
}

function displayHost(siteUrl: string): string {
  return siteUrl.replace(/^https?:\/\//, '').replace(/\/+$/, '')
}

function contactFields({ contact, siteUrl }: InquiryAutoReplyData): EmailField[] {
  const address = [contact.street, `${contact.postalCode} ${contact.city}`.trim()]
    .filter(Boolean)
    .join(', ')
  const fields: EmailField[] = []
  if (address) fields.push({ label: 'Adres', value: address })
  if (contact.phone) {
    fields.push({
      label: 'Telefon',
      value: formatPhone(contact.phone, { withCountryCode: true }),
      href: toTelHref(contact.phone),
    })
  }
  if (contact.email) {
    fields.push({ label: 'E-mail', value: contact.email, href: toMailtoHref(contact.email) })
  }
  if (contact.secretariatHours) fields.push({ label: 'Godziny', value: contact.secretariatHours })
  fields.push({ label: 'Strona', value: displayHost(siteUrl), href: siteUrl })
  return fields
}

function urgentLineHtml(contact: OfficeContact): string {
  if (!contact.phone) return ''
  const phone = formatPhone(contact.phone, { withCountryCode: true })
  return emailParagraph(
    `${escapeHtml(autoReplyLabels.urgent)} ${emailLink(toTelHref(contact.phone), phone, { nowrap: true })}`,
  )
}

export function inquiryAutoReplyEmail(data: InquiryAutoReplyData): EmailContent {
  const { contact, topic, message } = data
  const subject = autoReplySubject(contact)
  const topicFields: EmailField[] = topic ? [{ label: 'Temat sprawy', value: topic }] : []
  const html = emailDocument({
    title: subject,
    preheader: contact.replyTime ?? autoReplyTitle,
    body: [
      emailTitle(autoReplyTitle),
      contact.replyTime ? emailParagraph(escapeHtml(contact.replyTime)) : '',
      urgentLineHtml(contact),
      sectionHeading(autoReplyLabels.copy),
      topicFields.length ? emailFields(topicFields) : '',
      emailMessage(message),
      emailRule(),
      sectionHeading(contact.officeName || autoReplyLabels.contact),
      emailFields(contactFields(data), 'small'),
    ]
      .filter(Boolean)
      .join('\n'),
  })
  const urgentText = contact.phone
    ? [`${autoReplyLabels.urgent} ${formatPhone(contact.phone, { withCountryCode: true })}`]
    : []
  const text = [
    autoReplyTitle,
    '',
    ...(contact.replyTime ? [contact.replyTime] : []),
    ...urgentText,
    '',
    `${autoReplyLabels.copy}:`,
    ...textFields(topicFields),
    message,
    '',
    `-- ${contact.officeName || autoReplyLabels.contact} --`,
    ...textFields(contactFields(data)),
  ].join('\n')
  return { subject, html, text }
}
