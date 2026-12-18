import { SearchBox } from '@/components/blog/SearchBox'
import { Breadcrumbs } from '@/components/ui/Breadcrumbs'
import { Container } from '@/components/ui/Container'
import { getSiteUrl } from '@/lib/seo/paths'
import { fixOrphans } from '@/lib/typography/fixOrphans'

import styles from './BlogListing.module.css'

import type { BreadcrumbItem } from '@/lib/seo/schema/breadcrumbs'

export const blogLead =
  'Praktyczne artykuły o kredytach, windykacji, prawie rodzinnym, spadkach i prowadzeniu firmy.'

export type BlogHeaderProps = {
  title: string
  lead?: string | null
  breadcrumbs: BreadcrumbItem[]
  searchAction: string
  query: string
  searchStatus?: string | null
}

export function BlogHeader({
  title,
  lead,
  breadcrumbs,
  searchAction,
  query,
  searchStatus = null,
}: BlogHeaderProps) {
  return (
    <header className={styles.header} data-tone="dark">
      <Container>
        <Breadcrumbs items={breadcrumbs} siteUrl={getSiteUrl()} className={styles.crumbs} />
        <div className={styles.headerRow}>
          <div className={styles.headerText}>
            <h1 className="h1">{fixOrphans(title)}</h1>
            <p className="lead">{lead ?? blogLead}</p>
          </div>
          <div className={styles.search}>
            <SearchBox
              key={`${searchAction}?${query}`}
              action={searchAction}
              defaultValue={query}
              label="Szukaj na blogu"
              placeholder="np. zachowek, pozew, WIBOR"
            />
            <p className={styles.searchStatus} aria-live="polite">
              {searchStatus}
            </p>
          </div>
        </div>
      </Container>
    </header>
  )
}
