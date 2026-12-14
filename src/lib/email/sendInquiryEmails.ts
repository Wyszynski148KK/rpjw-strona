import { inquirySourceLabels } from '@/lib/payload/inquiries/inquirySources'
import { toOfficeContact } from '@/lib/payload/views/site/toOfficeContact'
import { getSiteUrl } from '@/lib/seo/paths'

import { inquiryAutoReplyEmail, inquiryNotificationEmail } from './templates'

import type { EmailContent } from './templates'
import type { Inquiry } from '@/types/payload-types'
import type { Payload } from 'payload'

type Env = Record<string, string | undefined>

type OutgoingEmail = EmailContent & { to: string; replyTo?: string }

function senderAddress(officeName: string, env: Env): string | undefined {
  const address = env.MAIL_FROM?.trim()
  if (!address) return undefined
  return officeName ? `"${officeName.replace(/"/g, '')}" <${address}>` : address
}

export async function sendInquiryEmails(
  payload: Payload,
  inquiry: Inquiry,
  env: Env = process.env,
): Promise<void> {
  const settings = await payload.findGlobal({ slug: 'site-settings', depth: 0 })
  const contact = toOfficeContact(settings)
  const officeRecipient = env.MAIL_TO?.trim() || contact.email
  const from = senderAddress(contact.officeName, env)

  const emails: OutgoingEmail[] = [
    {
      to: inquiry.email,
      replyTo: contact.email || undefined,
      ...inquiryAutoReplyEmail({
        contact,
        siteUrl: getSiteUrl(),
        topic: inquiry.topic,
        message: inquiry.message,
      }),
    },
  ]
  if (officeRecipient) {
    emails.unshift({
      to: officeRecipient,
      replyTo: inquiry.email,
      ...inquiryNotificationEmail({
        name: inquiry.name,
        email: inquiry.email,
        phone: inquiry.phone,
        topic: inquiry.topic,
        message: inquiry.message,
        sourceLabel: inquirySourceLabels[inquiry.source],
        consentText: inquiry.consentText,
        consentAt: inquiry.consentAt,
        adminUrl: `${getSiteUrl()}/admin/collections/inquiries/${inquiry.id}`,
      }),
    })
  }

  const results = await Promise.allSettled(
    emails.map(({ to, replyTo, subject, html, text }) =>
      payload.sendEmail({ to, replyTo, subject, html, text, ...(from ? { from } : {}) }),
    ),
  )
  results.forEach((result) => {
    if (result.status === 'rejected') {
      payload.logger.error({ err: result.reason }, 'Nie udało się wysłać e-maila z zapytania')
    }
  })
}
