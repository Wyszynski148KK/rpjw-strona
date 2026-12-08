import Link from 'next/link'

import { Heading } from '@/components/ui/Heading'
import { IconCircle } from '@/components/ui/IconCircle'
import { Tag } from '@/components/ui/Tag'
import { cx } from '@/lib/utils/cx'

import styles from './Tile.module.css'

import type { HeadingLevel } from '@/components/ui/Heading'
import type { IconName } from '@/components/ui/Icon'
import type { ReactNode } from 'react'

export type TileProps = {
  href: string
  title: string
  description?: ReactNode
  icon?: IconName
  tag?: string
  moreLabel?: string
  headingLevel?: HeadingLevel
  className?: string
}

export function Tile({
  href,
  title,
  description,
  icon,
  tag,
  moreLabel = 'Dowiedz się więcej →',
  headingLevel = 3,
  className,
}: TileProps) {
  return (
    <Link href={href} className={cx(styles.tile, className)} data-tone="light">
      {icon && <IconCircle name={icon} className={styles.icon} />}
      {tag && <Tag className={styles.tag}>{tag}</Tag>}
      <Heading level={headingLevel} size="h3" className={styles.title}>
        {title}
      </Heading>
      {description && <p className={styles.description}>{description}</p>}
      <span className={styles.more}>{moreLabel}</span>
    </Link>
  )
}
