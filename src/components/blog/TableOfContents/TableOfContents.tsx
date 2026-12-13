'use client'

import { minTableOfContentsItems } from '@/lib/blog'
import { cx } from '@/lib/utils/cx'

import styles from './TableOfContents.module.css'
import { useActiveHeading } from './useActiveHeading'

import type { PostHeading } from '@/lib/blog'
import type { MouseEvent } from 'react'

export type TableOfContentsProps = {
  headings: PostHeading[]
  className?: string
}

function scrollToHeading(event: MouseEvent<HTMLAnchorElement>, id: string) {
  const target = document.getElementById(id)
  if (!target) return
  event.preventDefault()
  target.scrollIntoView({ behavior: 'smooth', block: 'start' })
  window.history.replaceState(null, '', `#${id}`)
}

export function TableOfContents({ headings, className }: TableOfContentsProps) {
  const activeId = useActiveHeading(headings.map((heading) => heading.id))

  if (headings.length < minTableOfContentsItems) return null

  return (
    <aside className={cx(styles.aside, className)} aria-label="Spis treści">
      <div className={styles.box}>
        <strong className={styles.title}>Spis treści</strong>
        <nav aria-label="Spis treści artykułu">
          <ul className={styles.list}>
            {headings.map((heading) => (
              <li key={heading.id} className={cx(heading.level > 2 && styles.nested)}>
                <a
                  href={`#${heading.id}`}
                  className={styles.link}
                  aria-current={heading.id === activeId ? 'location' : undefined}
                  onClick={(event) => scrollToHeading(event, heading.id)}
                >
                  {heading.text}
                </a>
              </li>
            ))}
          </ul>
        </nav>
      </div>
    </aside>
  )
}
