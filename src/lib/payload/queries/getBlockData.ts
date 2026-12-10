import { getLatestPosts } from './getPostCards'
import { getSpecializationCards } from './getSpecializationCards'

import type { BlockData, PageBlock } from '@/types/blocks'
import type { SiteContext } from '@/types/site'

export const defaultLatestPostsLimit = 3

export function getLatestPostsLimit(blocks: PageBlock[]): number {
  return blocks.reduce((limit, block) => {
    if (block.blockType !== 'cards' || block.source !== 'latestPosts') return limit
    return Math.max(limit, block.limit ?? defaultLatestPostsLimit)
  }, 0)
}

export function needsSpecializations(blocks: PageBlock[]): boolean {
  return blocks.some((block) => block.blockType === 'cards' && block.source === 'specializations')
}

export async function getBlockData(
  blocks: PageBlock[] | null | undefined,
  site: SiteContext,
): Promise<BlockData> {
  const list = blocks ?? []
  const postsLimit = getLatestPostsLimit(list)
  const [specializations, latestPosts] = await Promise.all([
    needsSpecializations(list) ? getSpecializationCards() : Promise.resolve([]),
    postsLimit > 0 ? getLatestPosts(postsLimit) : Promise.resolve([]),
  ])
  return { site, specializations, latestPosts }
}
