import { getDocumentPath } from '@/lib/seo/paths'
import { toMailtoHref, toTelHref } from '@/lib/utils/contact'

import type { LayoutLink } from '@/types/layout'
import type { Navigation } from '@/types/payload-types'

export type PayloadLink = {
  type: 'none' | 'internal' | 'external' | 'email' | 'phone'
  label?: string | null
  reference?: Navigation['cta']['reference']
  url?: string | null
  newTab?: boolean | null
}

export type LinkContact = {
  phone?: string | null
  email?: string | null
}

function resolveHref(link: PayloadLink, contact: LinkContact): string | null {
  switch (link.type) {
    case 'internal': {
      const target = link.reference?.value
      if (!link.reference || !target || typeof target !== 'object') return null
      return getDocumentPath(link.reference.relationTo, target.slug)
    }
    case 'external':
      return link.url?.trim() || null
    case 'email':
      return contact.email ? toMailtoHref(contact.email) : null
    case 'phone':
      return contact.phone ? toTelHref(contact.phone) : null
    default:
      return null
  }
}

export function resolveLink(
  link: PayloadLink | null | undefined,
  contact: LinkContact = {},
): LayoutLink | null {
  if (!link) return null
  const href = resolveHref(link, contact)
  const label = link.label?.trim()
  if (!href || !label) return null
  return { href, label, newTab: link.type === 'external' && Boolean(link.newTab) }
}

export function resolveLinks(
  links: PayloadLink[] | null | undefined,
  contact: LinkContact = {},
): LayoutLink[] {
  return (links ?? []).flatMap((link) => resolveLink(link, contact) ?? [])
}
