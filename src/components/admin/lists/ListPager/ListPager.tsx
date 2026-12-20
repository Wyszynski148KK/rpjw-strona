import { Link } from '@payloadcms/ui'

import { buildListHref } from '../listParams'
import styles from './ListPager.module.css'

export type ListPagerProps = {
  path: string
  page: number
  totalPages: number
  params?: Record<string, string | undefined>
}

export function ListPager({ path, page, totalPages, params }: ListPagerProps) {
  if (totalPages <= 1) return null
  const hrefFor = (target: number) =>
    buildListHref(path, { ...params, strona: target > 1 ? target : null })
  return (
    <nav className={styles.pager} aria-label="Strony listy">
      {page > 1 ? (
        <Link href={hrefFor(page - 1)} prefetch={false} className="abtn abtn-s">
          ← Poprzednia
        </Link>
      ) : null}
      <span>
        Strona {page} z {totalPages}
      </span>
      {page < totalPages ? (
        <Link href={hrefFor(page + 1)} prefetch={false} className="abtn abtn-s">
          Następna →
        </Link>
      ) : null}
    </nav>
  )
}
