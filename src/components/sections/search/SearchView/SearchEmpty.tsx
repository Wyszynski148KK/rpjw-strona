import { Button } from '@/components/ui/Button'
import { Icon } from '@/components/ui/Icon'
import { contactPath, specializationsListPath } from '@/lib/seo/paths'

import styles from './SearchView.module.css'

export type SearchEmptyProps = {
  query: string
}

export function SearchEmpty({ query }: SearchEmptyProps) {
  return (
    <div className={styles.empty}>
      <span className={styles.emptyIcon}>
        <Icon name="search" size={22} />
      </span>
      <h2 className="h3">Brak wyników</h2>
      <p className={styles.emptyText}>
        Nie znalazłem niczego dla „{query}”. Sprawdź pisownię, użyj ogólniejszego słowa albo zobacz
        listę specjalizacji.
      </p>
      <div className={styles.emptyActions}>
        <Button href={specializationsListPath} variant="line" size="sm">
          Specjalizacje
        </Button>
        <Button href={contactPath} size="sm">
          Zadaj pytanie
        </Button>
      </div>
    </div>
  )
}
