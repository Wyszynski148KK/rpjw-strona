import { getAbsoluteUrl, getSiteUrl } from './paths'

import type { JsonLdValue } from './jsonLd'
import type { Page } from '@/types/payload-types'
import type { SiteContext } from '@/types/site'

const pricePattern = /(\d{1,3}(?:[  ]\d{3})+|\d+)(?:,(\d{1,2}))?\s*zł/

export function parsePlnPrice(text: string | null | undefined): string | null {
  const match = text?.match(pricePattern)
  if (!match) return null
  const whole = match[1].replace(/[  ]/g, '')
  const fraction = (match[2] ?? '').padEnd(2, '0')
  return `${whole}.${fraction}`
}

type OfferSource = { name: string; price: string | null; description?: string | null }

function collectOffers(page: Page): OfferSource[] {
  return (page.layout ?? []).flatMap((block) =>
    block.blockType === 'consultationPlans'
      ? (block.plans ?? []).map((plan) => ({
          name: plan.name,
          price: parsePlnPrice(plan.price),
          description: plan.priceNote,
        }))
      : [],
  )
}

export function buildOfferJsonLd({
  page,
  path,
  description,
  site,
}: {
  page: Page
  path: string
  description?: string | null
  site: SiteContext
}): JsonLdValue | null {
  const offers = collectOffers(page).filter((offer) => offer.price)
  if (offers.length === 0) return null
  const data: Record<string, JsonLdValue> = {
    '@context': 'https://schema.org',
    '@type': 'Service',
    name: page.meta?.title || page.title,
    serviceType: 'Pomoc prawna',
    url: getAbsoluteUrl(path),
    areaServed: { '@type': 'Country', name: 'Polska' },
    provider: {
      '@type': 'LegalService',
      '@id': `${getSiteUrl()}/#kancelaria`,
      name: site.contact.officeName,
    },
    offers: offers.map((offer) => {
      const item: Record<string, JsonLdValue> = {
        '@type': 'Offer',
        name: offer.name,
        price: offer.price,
        priceCurrency: 'PLN',
        url: getAbsoluteUrl(path),
        priceSpecification: {
          '@type': 'PriceSpecification',
          price: offer.price,
          priceCurrency: 'PLN',
          valueAddedTaxIncluded: true,
        },
      }
      if (offer.description) item.description = offer.description
      return item
    }),
  }
  if (description) data.description = description
  return data
}
