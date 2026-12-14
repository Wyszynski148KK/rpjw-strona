import { nodemailerAdapter } from '@payloadcms/email-nodemailer'

import type { NodemailerAdapterArgs } from '@payloadcms/email-nodemailer'
import type { EmailAdapter } from 'payload'

type Env = Record<string, string | undefined>

export const defaultMailFromName = 'Strona kancelarii'

export function getSmtpSettings(env: Env = process.env): NodemailerAdapterArgs | null {
  const host = env.SMTP_HOST?.trim()
  const from = env.MAIL_FROM?.trim()
  if (!host || !from) return null
  const port = Number(env.SMTP_PORT) || 587
  const user = env.SMTP_USER?.trim()
  return {
    defaultFromAddress: from,
    defaultFromName: env.MAIL_FROM_NAME?.trim() || defaultMailFromName,
    skipVerify: true,
    transportOptions: {
      host,
      port,
      secure: port === 465,
      auth: user ? { user, pass: env.SMTP_PASS ?? '' } : undefined,
    },
  }
}

export function buildEmailAdapter(env: Env = process.env): Promise<EmailAdapter> | undefined {
  const settings = getSmtpSettings(env)
  return settings ? nodemailerAdapter(settings) : undefined
}
