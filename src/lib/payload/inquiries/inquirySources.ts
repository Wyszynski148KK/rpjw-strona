import type { ContactVariant } from '@/lib/validation/contact'
import type { Inquiry } from '@/types/payload-types'

export type InquirySource = Inquiry['source']

export const inquirySourceLabels: Record<InquirySource, string> = {
  contactForm: 'Formularz kontaktowy',
  homePage: 'Strona główna',
}

export const inquirySourceByVariant: Record<ContactVariant, InquirySource> = {
  full: 'contactForm',
  short: 'homePage',
}
