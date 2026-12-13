import Link from 'next/link'

import { Tag } from '@/components/ui/Tag'

import styles from './SearchView.module.css'

import type { SearchResult } from '@/lib/payload/queries'

export type SearchResultsProps = {
  results: SearchResult[]
}

export function SearchResults({ results }: SearchResultsProps) {
  return (
    <ul className={styles.results}>
      {results.map((result) => (
        <li key={result.id}>
          <Link href={result.href} className={styles.result}>
            <Tag className={styles.type}>{result.type}</Tag>
            <strong className={styles.resultTitle}>{result.title}</strong>
            <span className={styles.description}>{result.description}</span>
          </Link>
        </li>
      ))}
    </ul>
  )
}
