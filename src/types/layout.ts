import type { AnalyticsSource } from '@/lib/consent'
import type { Specialization } from '@/types/payload-types'

export type LayoutLink = {
  href: string
  label: string
  newTab: boolean
}

export type NavItem = LayoutLink & {
  hasMegaMenu: boolean
}

export type SpecializationLink = {
  name: string
  href: string
  icon: Specialization['icon']
}

export type OfficeContact = {
  officeName: string
  phone: string
  email: string
  street: string
  postalCode: string
  city: string
  secretariatHours: string | null
  meetingHours: string | null
  replyTime: string | null
  nip: string | null
  registryNumber: string | null
}

export type MegaMenuFooter = {
  text: string | null
  link: LayoutLink | null
}

export type FooterColumn = {
  heading: string
  links: LayoutLink[]
}

export type KirpBadge = {
  href: string | null
}

export type FooterContent = {
  description: string | null
  columns: FooterColumn[]
  legalLinks: LayoutLink[]
  kirpBadge: KirpBadge | null
}

export type LayoutData = {
  contact: OfficeContact
  navItems: NavItem[]
  cta: LayoutLink | null
  megaMenu: MegaMenuFooter
  specializations: SpecializationLink[]
  footer: FooterContent
  analytics: AnalyticsSource | null
}
