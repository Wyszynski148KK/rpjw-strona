import Image from 'next/image'

import { ReadingTime } from '@/components/blog/ReadingTime'
import { Breadcrumbs } from '@/components/ui/Breadcrumbs'
import { Container } from '@/components/ui/Container'
import { Tag } from '@/components/ui/Tag'
import { formatPostDate, toIsoDate } from '@/lib/blog'
import { getSiteUrl } from '@/lib/seo/paths'
import { fixOrphans } from '@/lib/typography/fixOrphans'

import styles from './PostHeader.module.css'

import type { BreadcrumbItem } from '@/lib/seo/schema/breadcrumbs'
import type { ImageData } from '@/types/blocks'

export type PostHeaderProps = {
  title: string
  breadcrumbs: BreadcrumbItem[]
  category?: { name: string; href: string } | null
  authorLine?: string | null
  publishedAt?: string | null
  updatedAt?: string | null
  readingTime?: number | null
  image?: ImageData | null
}

const headerImageSizes = '(min-width: 1260px) 1206px, calc(100vw - 54px)'

export function PostHeader({
  title,
  breadcrumbs,
  category,
  authorLine,
  publishedAt,
  updatedAt,
  readingTime,
  image,
}: PostHeaderProps) {
  const date = formatPostDate(publishedAt)
  const isoDate = toIsoDate(publishedAt)
  const updateDate = formatPostDate(updatedAt)
  const updateIsoDate = toIsoDate(updatedAt)

  return (
    <header className={styles.header} data-tone="dark">
      <Container>
        <Breadcrumbs items={breadcrumbs} siteUrl={getSiteUrl()} className={styles.crumbs} />
      </Container>
      <Container className={styles.body}>
        <div className={styles.text}>
          {category && (
            <Tag href={category.href} className={styles.tag}>
              {category.name}
            </Tag>
          )}
          <h1 className="h1">{fixOrphans(title)}</h1>
          <div className={styles.meta}>
            {authorLine && <span>{authorLine}</span>}
            {date && isoDate && (
              <span>
                <time dateTime={isoDate}>{date}</time>
              </span>
            )}
            {updateDate && updateIsoDate && (
              <span>
                Aktualizacja: <time dateTime={updateIsoDate}>{updateDate}</time>
              </span>
            )}
            <ReadingTime minutes={readingTime} />
          </div>
        </div>
        {image && (
          <Image
            src={image.src}
            alt={image.alt}
            width={image.width}
            height={image.height}
            sizes={headerImageSizes}
            preload
            fetchPriority="high"
            className={styles.image}
          />
        )}
      </Container>
    </header>
  )
}
