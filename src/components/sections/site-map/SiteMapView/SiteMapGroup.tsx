import { TextLink } from '@/components/ui/TextLink'
import { fixOrphans } from '@/lib/typography/fixOrphans'

import styles from './SiteMapView.module.css'

export type SiteMapGroupProps = {
  heading: string
  href?: string
  links: { title: string; href: string }[]
}

export function SiteMapGroup({ heading, href, links }: SiteMapGroupProps) {
  if (links.length === 0 && !href) return null
  return (
    <div>
      <h2 className={`h4 ${styles.heading}`}>
        {href ? (
          <TextLink href={href} variant="inline">
            {heading}
          </TextLink>
        ) : (
          heading
        )}
      </h2>
      {links.length > 0 && (
        <ul className={styles.list}>
          {links.map((link) => (
            <li key={link.href}>
              <TextLink href={link.href} variant="inline">
                {fixOrphans(link.title)}
              </TextLink>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
