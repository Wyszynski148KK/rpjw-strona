import Image from 'next/image'
import Link from 'next/link'

import { Icon } from '@/components/ui/Icon'
import { Tag } from '@/components/ui/Tag'
import { imageSizes } from '@/config/imageSizes'
import { fixOrphans } from '@/lib/typography/fixOrphans'
import { cx } from '@/lib/utils/cx'

import styles from './PostCard.module.css'
import { PostMeta } from './PostMeta'

import type { PostCard as PostCardData } from '@/types/blocks'

export const postCardFallbackSrc = '/brand/sygnet-kancelaria-radcy-prawnego.png'

export type PostCardProps = {
  post: PostCardData
  headingLevel?: 'h2' | 'h3'
}

export const postCardMoreLabel = 'Dowiedz się więcej'

export function PostCard({ post, headingLevel = 'h2' }: PostCardProps) {
  const Title = headingLevel

  return (
    <Link href={post.href} className={styles.card} data-post-card>
      {post.image ? (
        <Image
          src={post.image.src}
          alt={post.image.alt}
          width={post.image.width}
          height={post.image.height}
          sizes={imageSizes.card}
          className={styles.image}
        />
      ) : (
        <span className={styles.fallback}>
          <Image
            src={postCardFallbackSrc}
            alt=""
            width={250}
            height={211}
            className={styles.sygnet}
          />
        </span>
      )}
      <span className={styles.body}>
        {post.category && <Tag className={styles.tag}>{post.category}</Tag>}
        <Title className={`h4 ${styles.title}`}>{fixOrphans(post.title)}</Title>
        <span className={cx('lineClamp3', styles.excerpt)}>{fixOrphans(post.excerpt)}</span>
        <PostMeta
          publishedAt={post.publishedAt}
          readingTime={post.readingTime}
          className={styles.meta}
        />
        <span className={styles.more}>
          {postCardMoreLabel}
          <Icon name="arrow-right" size={18} />
        </span>
      </span>
    </Link>
  )
}
