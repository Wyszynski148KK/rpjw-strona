import { PostCard } from '@/components/blog/PostCard'
import { Reveal } from '@/components/ui/Reveal'
import { cx } from '@/lib/utils/cx'

import styles from './PostGrid.module.css'

import type { PostCard as PostCardData } from '@/types/blocks'

export type PostGridProps = {
  posts: PostCardData[]
  headingLevel?: 'h2' | 'h3'
  className?: string
}

export function PostGrid({ posts, headingLevel = 'h2', className }: PostGridProps) {
  if (posts.length === 0) return null
  return (
    <ul className={cx(styles.grid, className)}>
      {posts.map((post) => (
        <Reveal key={post.id} as="li" className={styles.cell}>
          <PostCard post={post} headingLevel={headingLevel} />
        </Reveal>
      ))}
    </ul>
  )
}
