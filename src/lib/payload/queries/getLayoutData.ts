import { cache } from 'react'

import { resolveLink, resolveLinks } from '@/lib/payload/resolveLink'

import { getFooter } from './getFooter'
import { getMenuSpecializations } from './getMenuSpecializations'
import { getNavigation } from './getNavigation'
import { getSiteSettings } from './getSiteSettings'

import type { LayoutData, NavItem, OfficeContact } from '@/types/layout'
import type { SiteSetting } from '@/types/payload-types'

function toOfficeContact(settings: SiteSetting): OfficeContact {
  return {
    officeName: settings.officeName ?? '',
    phone: settings.phone ?? '',
    email: settings.email ?? '',
    street: settings.address?.street ?? '',
    postalCode: settings.address?.postalCode ?? '',
    city: settings.address?.city ?? '',
    secretariatHours: settings.secretariatHours || null,
    meetingHours: settings.meetingHours || null,
    nip: settings.nip || null,
    registryNumber: settings.registryNumber || null,
  }
}

export const getLayoutData = cache(async (): Promise<LayoutData> => {
  const [settings, navigation, footer, specializations] = await Promise.all([
    getSiteSettings(),
    getNavigation(),
    getFooter(),
    getMenuSpecializations(),
  ])
  const contact = toOfficeContact(settings)

  const navItems = (navigation.menuItems ?? []).flatMap((item): NavItem[] => {
    const link = resolveLink(item, contact)
    return link ? [{ ...link, hasMegaMenu: Boolean(item.showSpecializations) }] : []
  })

  return {
    contact,
    navItems,
    cta: resolveLink(navigation.cta, contact),
    megaMenu: {
      text: navigation.megaMenuFooterText || null,
      link: resolveLink(navigation.megaMenuLink, contact),
    },
    specializations,
    footer: {
      description: footer.description || null,
      columns: (footer.columns ?? []).map((column) => ({
        heading: column.heading,
        links: resolveLinks(column.links, contact),
      })),
      legalLinks: resolveLinks(footer.legalLinks, contact),
    },
  }
})
