import Image from 'next/image'
import Link from 'next/link'

import { Reveal } from '@/components/ui/Reveal'
import { Tag } from '@/components/ui/Tag'
import { imageSizes } from '@/config/imageSizes'

import styles from './RelatedContent.module.css'

import type { PostCard } from '@/types/blocks'

export type RelatedPostsProps = {
  items: PostCard[]
}

export function RelatedPosts({ items }: RelatedPostsProps) {
  if (items.length === 0) return null
  return (
    <div className={styles.group}>
      <h2 className={`h3 ${styles.postsTitle}`}>Powiązane wpisy z bloga</h2>
      <div className={styles.grid2}>
        {items.map((post) => (
          <Reveal key={post.id} className={styles.cell}>
            <Link href={post.href} className={`${styles.card} ${styles.postCard}`}>
              {post.image && (
                <Image
                  src={post.image.src}
                  alt={post.image.alt}
                  width={110}
                  height={80}
                  sizes={imageSizes.thumbnail}
                  className={styles.thumbnail}
                />
              )}
              <span className={styles.postBody}>
                {post.category && <Tag className={styles.tag}>{post.category}</Tag>}
                <h3 className={`h4 ${styles.postTitle}`}>{post.title}</h3>
              </span>
            </Link>
          </Reveal>
        ))}
      </div>
    </div>
  )
}
