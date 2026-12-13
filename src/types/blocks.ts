import type { IconName } from '@/components/ui/Icon'
import type { Page } from '@/types/payload-types'
import type { SiteContext } from '@/types/site'

export type PageBlock = NonNullable<Page['layout']>[number]

export type PageBlockType = PageBlock['blockType']

export type BlockOf<T extends PageBlockType> = Extract<PageBlock, { blockType: T }>

export type ImageData = {
  src: string
  alt: string
  width: number
  height: number
}

export type SpecializationCard = {
  id: number
  name: string
  href: string
  icon: IconName
  shortDescription: string
}

export type PostCard = {
  id: number
  title: string
  href: string
  excerpt: string
  category: string | null
  image: ImageData | null
  publishedAt?: string | null
  readingTime?: number | null
}

export type BlockData = {
  site: SiteContext
  specializations: SpecializationCard[]
  latestPosts: PostCard[]
}

export type BlockRenderProps<T extends PageBlockType> = {
  block: BlockOf<T>
  data: BlockData
  isFirst: boolean
  headingId: string
}
