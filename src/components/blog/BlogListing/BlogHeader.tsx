import { SearchBox } from '@/components/blog/SearchBox'
import { Breadcrumbs } from '@/components/ui/Breadcrumbs'
import { Container } from '@/components/ui/Container'
import { getSiteUrl } from '@/lib/seo/paths'

import styles from './BlogListing.module.css'

import type { BreadcrumbItem } from '@/lib/seo/breadcrumbs'

export const blogLead =
  'Praktyczne artykuły o kredytach, windykacji, prawie rodzinnym, spadkach i prowadzeniu firmy.'

export type BlogHeaderProps = {
  title: string
  breadcrumbs: BreadcrumbItem[]
  searchAction: string
  query: string
}

export function BlogHeader({ title, breadcrumbs, searchAction, query }: BlogHeaderProps) {
  return (
    <header className={styles.header} data-tone="dark">
      <Container>
        <Breadcrumbs items={breadcrumbs} siteUrl={getSiteUrl()} className={styles.crumbs} />
        <div className={styles.headerRow}>
          <div className={styles.headerText}>
            <h1 className="h1">{title}</h1>
            <p className="lead">{blogLead}</p>
          </div>
          <SearchBox
            key={`${searchAction}?${query}`}
            action={searchAction}
            defaultValue={query}
            label="Szukaj na blogu"
            placeholder="np. zachowek, pozew, WIBOR"
            className={styles.search}
          />
        </div>
      </Container>
    </header>
  )
}
