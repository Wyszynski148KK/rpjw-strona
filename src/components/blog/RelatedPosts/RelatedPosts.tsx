import { PostGrid } from '@/components/blog/PostGrid'
import { Section } from '@/components/ui/Section'

import styles from './RelatedPosts.module.css'

import type { PostCard } from '@/types/blocks'

export type RelatedPostsProps = {
  posts: PostCard[]
}

export function RelatedPosts({ posts }: RelatedPostsProps) {
  if (posts.length === 0) return null
  return (
    <Section tone="navy" aria-labelledby="powiazane-wpisy" className={styles.section}>
      <h2 className={`h2 ${styles.heading}`} id="powiazane-wpisy">
        Powiązane wpisy
      </h2>
      <PostGrid posts={posts} headingLevel="h3" />
    </Section>
  )
}
