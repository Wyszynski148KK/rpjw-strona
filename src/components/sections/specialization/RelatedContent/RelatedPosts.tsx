import { PostGrid } from '@/components/blog/PostGrid'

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
      <PostGrid posts={items} headingLevel="h3" />
    </div>
  )
}
