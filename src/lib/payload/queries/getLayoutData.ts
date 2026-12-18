import { cache } from 'react'

import { getSiteEnv } from '@/config/siteEnv'
import { resolveAnalyticsSource } from '@/lib/consent'
import { resolveLink, resolveLinks } from '@/lib/payload/resolveLink'
import { toOfficeContact } from '@/lib/payload/views/site'

import { getFooter } from './getFooter'
import { getMenuSpecializations } from './getMenuSpecializations'
import { getNavigation } from './getNavigation'
import { getSiteSettings } from './getSiteSettings'

import type { LayoutData, NavItem } from '@/types/layout'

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
      kirpBadge: settings.showKirpLogo === false ? null : { href: settings.kirpUrl || null },
    },
    analytics: resolveAnalyticsSource(settings, getSiteEnv()),
  }
})
