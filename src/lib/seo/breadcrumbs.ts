import type { JsonLdValue } from './jsonLd'

export type BreadcrumbItem = {
  label: string
  href: string
}

export function toAbsoluteUrl(href: string, siteUrl: string): string {
  return new URL(href, siteUrl.endsWith('/') ? siteUrl : `${siteUrl}/`)
    .toString()
    .replace(/\/$/, '')
}

export function buildBreadcrumbJsonLd(items: BreadcrumbItem[], siteUrl: string): JsonLdValue {
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: items.map((item, index) => ({
      '@type': 'ListItem',
      position: index + 1,
      name: item.label,
      item: toAbsoluteUrl(item.href, siteUrl),
    })),
  }
}
