import Image from 'next/image'
import Link from 'next/link'

import { PostMeta } from '@/components/blog/PostCard'
import { Icon } from '@/components/ui/Icon'
import { Reveal } from '@/components/ui/Reveal'
import { Tag } from '@/components/ui/Tag'
import { imageSizes } from '@/config/imageSizes'
import { fixOrphans } from '@/lib/typography/fixOrphans'
import { cx } from '@/lib/utils/cx'

import styles from './FeaturedPost.module.css'

import type { PostCard } from '@/types/blocks'

export type FeaturedPostProps = {
  post: PostCard
}

export function FeaturedPost({ post }: FeaturedPostProps) {
  return (
    <Reveal className={styles.wrapper}>
      <Link href={post.href} className={styles.card}>
        {post.image && (
          <Image
            src={post.image.src}
            alt={post.image.alt}
            width={post.image.width}
            height={post.image.height}
            preload
            fetchPriority="high"
            sizes={imageSizes.featuredPost}
            className={styles.image}
          />
        )}
        <span className={styles.body}>
          <span className={styles.tags}>
            <Tag className={styles.featuredTag}>Wyróżniony</Tag>
            {post.category && <Tag className={styles.category}>{post.category}</Tag>}
          </span>
          <h2 className={`h2 ${styles.title}`}>{fixOrphans(post.title)}</h2>
          <span className={cx('lineClamp3', styles.excerpt)}>{fixOrphans(post.excerpt)}</span>
          <PostMeta
            publishedAt={post.publishedAt}
            readingTime={post.readingTime}
            className={styles.meta}
          />
          <span className={styles.more}>
            Czytaj artykuł
            <Icon name="arrow-right" size={18} />
          </span>
        </span>
      </Link>
    </Reveal>
  )
}
