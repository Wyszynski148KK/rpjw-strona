'use client'

import { submitContactForm } from '@/app/(frontend)/kontakt/actions'

import { FullContactForm } from './FullContactForm'
import { ShortContactForm } from './ShortContactForm'

import type { SubmitContact } from './useContactSubmission'
import type { ContactVariant } from '@/lib/validation/contact'

export type ContactFormProps = {
  variant: ContactVariant
  topics?: string[]
  turnstileSiteKey?: string | null
  submit?: SubmitContact
}

export function ContactForm({
  variant,
  topics = [],
  turnstileSiteKey = null,
  submit = submitContactForm,
}: ContactFormProps) {
  if (variant === 'full') {
    return <FullContactForm topics={topics} turnstileSiteKey={turnstileSiteKey} submit={submit} />
  }
  return <ShortContactForm turnstileSiteKey={turnstileSiteKey} submit={submit} />
}
