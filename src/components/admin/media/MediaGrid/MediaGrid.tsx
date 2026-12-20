import { Link } from '@payloadcms/ui'
import Image from 'next/image'

import styles from './MediaGrid.module.css'

import type { MediaItem } from '../mediaItem'

export type MediaGridProps = {
  items: MediaItem[]
  selectedId?: number
  hrefFor: (id: number) => string
}

export function MediaGrid({ items, selectedId, hrefFor }: MediaGridProps) {
  return (
    <ul className={styles.grid} aria-label="Pliki">
      {items.map(({ id, filename, alt, thumbnailUrl, before, after }) => (
        <li key={id}>
          <Link
            href={hrefFor(id)}
            prefetch={false}
            scroll={false}
            className={styles.tile}
            aria-current={id === selectedId ? 'true' : undefined}
          >
            <span className={styles.image}>
              {thumbnailUrl ? (
                <Image src={thumbnailUrl} alt="" width={400} height={300} unoptimized />
              ) : null}
            </span>
            <span className={styles.name}>{filename}</span>
            {before ? <span className={styles.size}>Przed: {before}</span> : null}
            {after ? <span className={styles.size}>Po: {after}</span> : null}
            <span className={alt ? styles.hasAlt : styles.noAlt}>
              {alt ? '✓ alt uzupełniony' : '⚠ brak alt'}
            </span>
          </Link>
        </li>
      ))}
    </ul>
  )
}
