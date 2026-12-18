import { RenderBlocks } from '@/components/blocks/RenderBlocks'
import { RichText } from '@/components/blocks/RichText'
import { PageHeader } from '@/components/layout/PageHeader'
import { GoogleReviews } from '@/components/reviews/GoogleReviews'
import { ContactSection } from '@/components/sections/contact/ContactSection'
import { LegalContent } from '@/components/sections/legal/LegalContent'
import {
  HeaderActions,
  PriceSummary,
  hasPriceSummary,
} from '@/components/sections/page/PageHeaderExtras'
import { getImage } from '@/lib/payload/media'
import { resolveLink, resolveLinks } from '@/lib/payload/resolveLink'
import { getReviewsPosition } from '@/lib/reviews/placement'
import { getDocumentPath } from '@/lib/seo/paths'

import styles from './PageView.module.css'

import type { BlockOverrides } from '@/components/blocks/RenderBlocks'
import type { DocumentLink } from '@/lib/payload/queries'
import type { BlockData } from '@/types/blocks'
import type { Page } from '@/types/payload-types'
import type { ReviewsSectionData } from '@/types/reviews'
import type { ReactNode } from 'react'

export type PageViewProps = {
  page: Page
  blockData: BlockData
  legalDocuments?: DocumentLink[]
  overrides?: BlockOverrides
  withPhoto?: boolean
  contactSection?: ReactNode
  afterBlocks?: ReactNode
  reviews?: ReviewsSectionData | null
}

export const reviewLabel = '[DO WERYFIKACJI PRZEZ KLIENTA]'

const dateFormatter = new Intl.DateTimeFormat('pl-PL', {
  day: 'numeric',
  month: 'long',
  year: 'numeric',
  timeZone: 'Europe/Warsaw',
})

export function hasHeroFirst(page: Page): boolean {
  return page.layout?.[0]?.blockType === 'hero'
}

export function PageView({
  page,
  blockData,
  legalDocuments,
  overrides,
  withPhoto = false,
  contactSection,
  afterBlocks,
  reviews,
}: PageViewProps) {
  const showHeader = !hasHeroFirst(page)
  const header = page.pageHeader
  const lastUpdated = page.type === 'legal' ? page.legal?.lastUpdated : null
  const contact = blockData.site.contact
  const headerLinks = resolveLinks(header?.buttons, contact)
  const priceCard = header?.priceCard
  const reviewsSection = reviews ? <GoogleReviews section={reviews} /> : null
  const reviewsPosition = getReviewsPosition(page)

  return (
    <>
      {showHeader && (
        <PageHeader
          title={header?.heading || page.title}
          eyebrow={header?.eyebrow}
          lead={header?.lead ? <RichText data={header.lead} /> : undefined}
          breadcrumbs={[
            { label: 'Strona główna', href: '/' },
            { label: page.title, href: getDocumentPath('pages', page.slug) },
          ]}
          photo={
            withPhoto || header?.image ? { image: getImage(header?.image, 'portrait') } : undefined
          }
          aside={
            hasPriceSummary(priceCard) ? (
              <PriceSummary card={priceCard} link={resolveLink(priceCard?.link, contact)} />
            ) : undefined
          }
        >
          <HeaderActions links={headerLinks} />
          {lastUpdated && (
            <p className={styles.updated}>
              <span>
                Data aktualizacji:{' '}
                <time dateTime={lastUpdated.slice(0, 10)}>
                  {dateFormatter.format(new Date(lastUpdated))}
                </time>
              </span>
              {page.needsReview && <span className={styles.review}>{reviewLabel}</span>}
            </p>
          )}
        </PageHeader>
      )}
      <RenderBlocks
        blocks={page.layout}
        data={blockData}
        overrides={overrides}
        hasPageHeading={showHeader}
        insertion={
          reviewsSection && reviewsPosition !== null
            ? { position: reviewsPosition, content: reviewsSection }
            : undefined
        }
      />
      {afterBlocks}
      {page.type === 'legal' && page.legal && (
        <LegalContent
          legal={page.legal}
          site={blockData.site}
          otherDocuments={legalDocuments?.filter(({ id }) => id !== page.id)}
        />
      )}
      {page.showContactSection && (contactSection ?? <ContactSection site={blockData.site} />)}
      {reviewsPosition === null && reviewsSection}
    </>
  )
}
