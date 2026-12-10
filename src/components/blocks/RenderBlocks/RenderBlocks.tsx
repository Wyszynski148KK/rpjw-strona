import { CardsBlock } from '@/components/blocks/CardsBlock'
import { CtaBlock } from '@/components/blocks/CtaBlock'
import { FaqBlock } from '@/components/blocks/FaqBlock'
import { GalleryBlock } from '@/components/blocks/GalleryBlock'
import { HeroBlock } from '@/components/blocks/HeroBlock'
import { TextBlock } from '@/components/blocks/TextBlock'

import type { BlockData, BlockRenderProps, PageBlock, PageBlockType } from '@/types/blocks'
import type { ComponentType } from 'react'

export type BlockComponents = {
  [T in PageBlockType]: ComponentType<BlockRenderProps<T>>
}

export type BlockOverrides = Partial<BlockComponents>

export const blockComponents: BlockComponents = {
  hero: HeroBlock,
  text: TextBlock,
  cards: CardsBlock,
  faq: FaqBlock,
  cta: CtaBlock,
  gallery: GalleryBlock,
}

export type RenderBlocksProps = {
  blocks: readonly PageBlock[] | null | undefined
  data: BlockData
  overrides?: BlockOverrides
  hasPageHeading?: boolean
}

function isKnownBlockType(type: unknown): type is PageBlockType {
  return typeof type === 'string' && Object.hasOwn(blockComponents, type)
}

export function RenderBlocks({
  blocks,
  data,
  overrides,
  hasPageHeading = false,
}: RenderBlocksProps) {
  if (!blocks?.length) return null
  const components: BlockComponents = { ...blockComponents, ...overrides }

  return (
    <>
      {blocks.map((block, index) => {
        if (!block || !isKnownBlockType(block.blockType)) return null
        const Component = components[block.blockType] as ComponentType<
          BlockRenderProps<PageBlockType>
        >
        return (
          <Component
            key={block.id ?? `${block.blockType}-${index}`}
            block={block}
            data={data}
            isFirst={index === 0 && !hasPageHeading}
            headingId={`blok-${index + 1}`}
          />
        )
      })}
    </>
  )
}
