'use server'

import { headers } from 'next/headers'
import { after } from 'next/server'

import { sendInquiryEmails } from '@/lib/email/sendInquiryEmails'
import { getPayloadClient } from '@/lib/payload/getPayloadClient'
import { createInquiry } from '@/lib/payload/inquiries/createInquiry'
import { inquirySourceByVariant } from '@/lib/payload/inquiries/inquirySources'
import { getClientIp, unknownClientIp } from '@/lib/security/clientIp'
import { contactRateLimiter } from '@/lib/security/rateLimit'
import { looksLikeSpam } from '@/lib/security/spamGuard'
import { getTurnstileKeys, verifyTurnstileToken } from '@/lib/security/turnstile'
import { contactConsentTexts } from '@/lib/validation/contact'
import {
  collectFieldErrors,
  contactSchemas,
  contactSubmissionSchema,
} from '@/lib/validation/contactSchemas'

import type { NewInquiry } from '@/lib/payload/inquiries/createInquiry'
import type { ContactResult, ContactVariant } from '@/lib/validation/contact'
import type {
  ContactSubmission,
  FullContactValues,
  ShortContactValues,
} from '@/lib/validation/contactSchemas'
import type { Inquiry } from '@/types/payload-types'

function toNewInquiry(
  variant: ContactVariant,
  values: FullContactValues | ShortContactValues,
): NewInquiry {
  const details = 'topic' in values ? { phone: values.phone || null, topic: values.topic } : {}
  return {
    name: values.name,
    email: values.email,
    message: values.message,
    source: inquirySourceByVariant[variant],
    consentText: contactConsentTexts[variant],
    ...details,
  }
}

async function isHuman(token: string | undefined, ip: string): Promise<boolean> {
  const keys = getTurnstileKeys()
  if (!keys) return true
  return verifyTurnstileToken(token, {
    secretKey: keys.secretKey,
    ip: ip === unknownClientIp ? undefined : ip,
  })
}

function sendEmailsAfterResponse(inquiry: Inquiry) {
  after(async () => {
    try {
      await sendInquiryEmails(await getPayloadClient(), inquiry)
    } catch (error) {
      console.error('Nie udało się wysłać e-maili z zapytania', error)
    }
  })
}

export async function submitContactForm(submission: ContactSubmission): Promise<ContactResult> {
  const parsed = contactSubmissionSchema.safeParse(submission)
  if (!parsed.success) return { status: 'error' }
  const { variant, values, website, elapsedMs, turnstileToken } = parsed.data

  if (looksLikeSpam({ website, elapsedMs })) return { status: 'success' }

  const validated = contactSchemas[variant].safeParse(values)
  if (!validated.success) {
    return { status: 'invalid', fieldErrors: collectFieldErrors(validated.error.issues) }
  }

  const ip = getClientIp(await headers())
  if (!contactRateLimiter.consume(ip).allowed) return { status: 'rateLimited' }
  if (!(await isHuman(turnstileToken, ip))) return { status: 'verificationFailed' }

  try {
    const inquiry = await createInquiry(toNewInquiry(variant, validated.data))
    sendEmailsAfterResponse(inquiry)
    return { status: 'success' }
  } catch (error) {
    console.error('Nie udało się zapisać zapytania z formularza', error)
    return { status: 'error' }
  }
}
