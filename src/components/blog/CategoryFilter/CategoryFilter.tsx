import { Tag } from '@/components/ui/Tag'
import { blogPath } from '@/lib/seo/paths'

import styles from './CategoryFilter.module.css'

import type { CategoryLink } from '@/lib/payload/queries'

export type CategoryFilterProps = {
  categories: CategoryLink[]
  activeSlug?: string | null
}

export function CategoryFilter({ categories, activeSlug = null }: CategoryFilterProps) {
  const items = [
    { key: 'all', label: 'Wszystkie', href: blogPath, current: !activeSlug },
    ...categories.map((category) => ({
      key: category.slug,
      label: category.name,
      href: category.href,
      current: category.slug === activeSlug,
    })),
  ]

  return (
    <nav aria-label="Filtr kategorii" className={styles.filter}>
      <ul className={styles.list}>
        {items.map((item) => (
          <li key={item.key}>
            <Tag href={item.href} current={item.current} className={styles.tag}>
              {item.label}
            </Tag>
          </li>
        ))}
      </ul>
    </nav>
  )
}
