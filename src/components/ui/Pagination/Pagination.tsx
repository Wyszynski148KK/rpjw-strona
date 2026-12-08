import Link from 'next/link'

import { cx } from '@/lib/utils/cx'

import { getPaginationItems } from './getPaginationItems'
import styles from './Pagination.module.css'

export type PaginationProps = {
  currentPage: number
  totalPages: number
  hrefForPage: (page: number) => string
  label?: string
  pageLabel?: (page: number) => string
  className?: string
}

export function Pagination({
  currentPage,
  totalPages,
  hrefForPage,
  label = 'Paginacja',
  pageLabel = (page) => `Strona ${page}`,
  className,
}: PaginationProps) {
  if (totalPages <= 1) return null

  return (
    <nav aria-label={label} className={cx(styles.pagination, className)}>
      <ul className={styles.list}>
        {getPaginationItems(currentPage, totalPages).map((item) =>
          typeof item === 'number' ? (
            <li key={item}>
              <Link
                href={hrefForPage(item)}
                className={styles.page}
                aria-label={pageLabel(item)}
                aria-current={item === currentPage ? 'page' : undefined}
              >
                {item}
              </Link>
            </li>
          ) : (
            <li key={item} className={styles.ellipsis} aria-hidden="true">
              …
            </li>
          ),
        )}
      </ul>
    </nav>
  )
}
