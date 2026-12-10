import { Breadcrumbs } from '@/components/ui/Breadcrumbs'
import { Container } from '@/components/ui/Container'
import { FramedPhoto } from '@/components/ui/FramedPhoto'
import { IconCircle } from '@/components/ui/IconCircle'
import { Reveal } from '@/components/ui/Reveal'
import { imageSizes } from '@/config/imageSizes'
import { getSiteUrl } from '@/lib/seo/paths'
import { cx } from '@/lib/utils/cx'

import styles from './PageHeader.module.css'

import type { IconName } from '@/components/ui/Icon'
import type { BreadcrumbItem } from '@/lib/seo/breadcrumbs'
import type { ImageData } from '@/types/blocks'
import type { ReactNode } from 'react'

export type PageHeaderProps = {
  title: string
  breadcrumbs: BreadcrumbItem[]
  eyebrow?: string | null
  lead?: ReactNode
  icon?: IconName
  photo?: { image: ImageData | null }
  children?: ReactNode
}

export function PageHeader({
  title,
  breadcrumbs,
  eyebrow,
  lead,
  icon,
  photo,
  children,
}: PageHeaderProps) {
  const text = (
    <div className={cx(styles.text, icon && styles.textWithIcon)}>
      {eyebrow && <span className={cx('eyebrow', styles.eyebrow)}>{eyebrow}</span>}
      <h1 className="h1">{title}</h1>
      {lead && <div className={cx('lead', styles.lead)}>{lead}</div>}
      {children}
    </div>
  )

  return (
    <header className={cx(styles.header, photo && styles.withPhoto)} data-tone="dark">
      <Container>
        <Breadcrumbs items={breadcrumbs} siteUrl={getSiteUrl()} className={styles.crumbs} />
      </Container>
      <Container className={cx(icon && styles.iconRow, photo && styles.split)}>
        {icon && <IconCircle name={icon} size="lg" />}
        {photo ? (
          <>
            <Reveal>
              <FramedPhoto
                image={photo.image ?? undefined}
                priority={Boolean(photo.image)}
                sizes={imageSizes.pagePortrait}
                className={styles.photo}
              />
            </Reveal>
            <Reveal>{text}</Reveal>
          </>
        ) : (
          text
        )}
      </Container>
    </header>
  )
}
