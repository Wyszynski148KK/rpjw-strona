import { RenderBlocks } from '@/components/blocks/RenderBlocks'
import { RichText } from '@/components/blocks/RichText'
import { PageHeader } from '@/components/layout/PageHeader'
import { ContactSection } from '@/components/sections/contact/ContactSection'
import { LegalContent } from '@/components/sections/legal/LegalContent'
import { getImage } from '@/lib/payload/media'
import { getDocumentPath } from '@/lib/seo/paths'

import styles from './PageView.module.css'

import type { BlockOverrides } from '@/components/blocks/RenderBlocks'
import type { BlockData } from '@/types/blocks'
import type { Page } from '@/types/payload-types'
import type { ReactNode } from 'react'

export type PageViewProps = {
  page: Page
  blockData: BlockData
  overrides?: BlockOverrides
  withPhoto?: boolean
  contactSection?: ReactNode
  afterBlocks?: ReactNode
}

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
  overrides,
  withPhoto = false,
  contactSection,
  afterBlocks,
}: PageViewProps) {
  const showHeader = !hasHeroFirst(page)
  const header = page.pageHeader
  const lastUpdated = page.type === 'legal' ? page.legal?.lastUpdated : null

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
        >
          {lastUpdated && (
            <p className={styles.updated}>
              Data aktualizacji:{' '}
              <time dateTime={lastUpdated.slice(0, 10)}>
                {dateFormatter.format(new Date(lastUpdated))}
              </time>
            </p>
          )}
        </PageHeader>
      )}
      <RenderBlocks
        blocks={page.layout}
        data={blockData}
        overrides={overrides}
        hasPageHeading={showHeader}
      />
      {afterBlocks}
      {page.type === 'legal' && page.legal && (
        <LegalContent legal={page.legal} site={blockData.site} />
      )}
      {page.showContactSection && (contactSection ?? <ContactSection site={blockData.site} />)}
    </>
  )
}
