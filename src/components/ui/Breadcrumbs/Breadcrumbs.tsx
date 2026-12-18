import Link from 'next/link'

import { buildBreadcrumbJsonLd } from '@/lib/seo/schema/breadcrumbs'
import { serializeJsonLd } from '@/lib/seo/schema/jsonLd'
import { cx } from '@/lib/utils/cx'

import styles from './Breadcrumbs.module.css'

import type { BreadcrumbItem } from '@/lib/seo/schema/breadcrumbs'

export type BreadcrumbsProps = {
  items: BreadcrumbItem[]
  siteUrl?: string
  label?: string
  className?: string
}

export function Breadcrumbs({ items, siteUrl, label = 'Okruszki', className }: BreadcrumbsProps) {
  const lastIndex = items.length - 1

  return (
    <nav aria-label={label} className={className}>
      <ol className={cx(styles.list)}>
        {items.map((item, index) => (
          <li
            key={item.href}
            className={styles.item}
            aria-current={index === lastIndex ? 'page' : undefined}
          >
            {index === lastIndex ? (
              item.label
            ) : (
              <Link href={item.href} className={styles.link}>
                {item.label}
              </Link>
            )}
          </li>
        ))}
      </ol>
      {siteUrl && (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: serializeJsonLd(buildBreadcrumbJsonLd(items, siteUrl)),
          }}
        />
      )}
    </nav>
  )
}
