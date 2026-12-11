import { unstable_cache } from 'next/cache'

import { contentTag } from '@/payload/hooks/revalidatePage'

export function cachedQuery<T>(
  keyParts: string[],
  tags: string[],
  query: () => Promise<T>,
): Promise<T> {
  return unstable_cache(query, keyParts, { tags: [...tags, contentTag] })()
}
