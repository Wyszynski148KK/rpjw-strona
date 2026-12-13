import { Button } from '@/components/ui/Button'
import { Icon } from '@/components/ui/Icon'
import { blogPath, bookingPagePath } from '@/lib/seo/paths'

import styles from './BlogListing.module.css'

export type BlogEmptyProps = {
  title: string
}

export function BlogEmpty({ title }: BlogEmptyProps) {
  return (
    <div className={styles.empty}>
      <span className={styles.emptyIcon}>
        <Icon name="search" size={22} />
      </span>
      <h2 className="h3">{title}</h2>
      <p className={styles.emptyText}>
        Spróbuj innego słowa lub kategorii. Możesz też zadać pytanie bezpośrednio – chętnie pomogę.
      </p>
      <div className={styles.emptyActions}>
        <Button href={blogPath} variant="line" size="sm">
          Pokaż wszystkie wpisy
        </Button>
        <Button href={bookingPagePath} size="sm">
          Umów spotkanie
        </Button>
      </div>
    </div>
  )
}
