import { PageHeader } from '@/components/layout/PageHeader'
import { Section } from '@/components/ui/Section'
import { blogPath, searchPath, siteMapPath, specializationsListPath } from '@/lib/seo/paths'

import { SiteMapGroup } from './SiteMapGroup'
import styles from './SiteMapView.module.css'

import type { SiteMapLinks } from '@/lib/payload/queries'

export type SiteMapViewProps = {
  links: SiteMapLinks
}

export const siteMapTitle = 'Mapa strony'

const searchLink = { href: searchPath, title: 'Wyszukiwarka' }

export function SiteMapView({ links }: SiteMapViewProps) {
  const { pages, specializations, posts, documents } = links
  return (
    <>
      <PageHeader
        title={siteMapTitle}
        breadcrumbs={[
          { label: 'Strona główna', href: '/' },
          { label: siteMapTitle, href: siteMapPath },
        ]}
      />
      <Section>
        <div className={styles.grid}>
          <SiteMapGroup heading="Kancelaria" links={[...pages, searchLink]} />
          <SiteMapGroup
            heading="Specjalizacje"
            href={specializationsListPath}
            links={specializations.map(({ name, href }) => ({ title: name, href }))}
          />
          <div className={styles.column}>
            <SiteMapGroup heading="Blog" href={blogPath} links={posts} />
            <SiteMapGroup heading="Dokumenty" links={documents} />
          </div>
        </div>
      </Section>
    </>
  )
}
