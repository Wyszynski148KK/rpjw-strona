import { Section } from '@/components/ui/Section'

import { RelatedPosts } from './RelatedPosts'
import { RelatedSpecializations } from './RelatedSpecializations'

import type { PostCard, SpecializationCard } from '@/types/blocks'

export type RelatedContentProps = {
  specializations: SpecializationCard[]
  posts: PostCard[]
}

export function RelatedContent({ specializations, posts }: RelatedContentProps) {
  if (specializations.length === 0 && posts.length === 0) return null
  return (
    <Section tone="navy" aria-label="Powiązane treści">
      <RelatedSpecializations items={specializations} />
      <RelatedPosts items={posts} />
    </Section>
  )
}
