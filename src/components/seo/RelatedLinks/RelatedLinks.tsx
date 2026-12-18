import { useId } from 'react'

import { TextLink } from '@/components/ui/TextLink'
import { fixOrphans } from '@/lib/typography/fixOrphans'
import { cx } from '@/lib/utils/cx'

import styles from './RelatedLinks.module.css'

export type RelatedLink = {
  label: string
  href: string
}

export type RelatedLinksProps = {
  heading: string
  links: RelatedLink[]
  className?: string
}

export function RelatedLinks({ heading, links, className }: RelatedLinksProps) {
  const headingId = useId()
  if (links.length === 0) return null
  return (
    <nav aria-labelledby={headingId} className={cx(styles.related, className)}>
      <h2 className="h4" id={headingId}>
        {heading}
      </h2>
      <ul className={styles.list}>
        {links.map(({ label, href }) => (
          <li key={href}>
            <TextLink href={href} variant="inline">
              {fixOrphans(label)}
            </TextLink>
          </li>
        ))}
      </ul>
    </nav>
  )
}
