import { TextLink } from '@/components/ui/TextLink'
import { fixOrphans } from '@/lib/typography/fixOrphans'

import styles from './Footer.module.css'

import type { LayoutLink } from '@/types/layout'

export type FooterLinksColumnProps = {
  heading: string
  links: LayoutLink[]
}

export function FooterLinksColumn({ heading, links }: FooterLinksColumnProps) {
  return (
    <div>
      <h2 className={styles.heading}>{heading}</h2>
      <ul className={styles.list}>
        {links.map((link) => (
          <li key={`${link.href}-${link.label}`}>
            <TextLink
              className={styles.link}
              href={link.href}
              target={link.newTab ? '_blank' : undefined}
              rel={link.newTab ? 'noopener noreferrer' : undefined}
            >
              {fixOrphans(link.label)}
            </TextLink>
          </li>
        ))}
      </ul>
    </div>
  )
}
