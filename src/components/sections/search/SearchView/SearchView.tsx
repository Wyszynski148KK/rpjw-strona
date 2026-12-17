import { SearchBox } from '@/components/blog/SearchBox'
import { Breadcrumbs } from '@/components/ui/Breadcrumbs'
import { Container } from '@/components/ui/Container'
import { Section } from '@/components/ui/Section'
import { isSearchableQuery } from '@/lib/blog'
import { getSiteUrl, searchPath } from '@/lib/seo/paths'

import { searchCountLabel } from './searchCountLabel'
import { SearchEmpty } from './SearchEmpty'
import { SearchResults } from './SearchResults'
import styles from './SearchView.module.css'

import type { SearchResult } from '@/lib/payload/queries'

export type SearchViewProps = {
  query: string
  results: SearchResult[]
}

export function SearchView({ query, results }: SearchViewProps) {
  return (
    <>
      <header className={styles.header} data-tone="dark">
        <Container>
          <Breadcrumbs
            items={[
              { label: 'Strona główna', href: '/' },
              { label: 'Wyniki wyszukiwania', href: searchPath },
            ]}
            siteUrl={getSiteUrl()}
            className={styles.crumbs}
          />
          <h1 className={`h1 ${styles.heading}`}>Wyniki wyszukiwania</h1>
          <SearchBox
            key={query}
            action={searchPath}
            defaultValue={query}
            label="Szukana fraza"
            hideLabel
            placeholder="Wpisz frazę, np. zachowek"
            className={styles.search}
          />
          <p className={styles.count} aria-live="polite">
            {searchCountLabel(query, results.length)}
          </p>
        </Container>
      </header>
      <Section>
        <div className={styles.body}>
          {results.length > 0 && <SearchResults results={results} />}
          {isSearchableQuery(query) && results.length === 0 && <SearchEmpty query={query} />}
        </div>
      </Section>
    </>
  )
}
