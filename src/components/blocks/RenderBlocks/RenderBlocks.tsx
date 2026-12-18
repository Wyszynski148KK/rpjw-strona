import { Fragment } from 'react'

import { CardsBlock } from '@/components/blocks/CardsBlock'
import { ConsultationPlansBlock } from '@/components/blocks/ConsultationPlansBlock'
import { CtaBlock } from '@/components/blocks/CtaBlock'
import { FaqBlock } from '@/components/blocks/FaqBlock'
import { FeeFormsBlock } from '@/components/blocks/FeeFormsBlock'
import { GalleryBlock } from '@/components/blocks/GalleryBlock'
import { HeroBlock } from '@/components/blocks/HeroBlock'
import { OfficeDetailsBlock } from '@/components/blocks/OfficeDetailsBlock'
import { PriceTablesBlock } from '@/components/blocks/PriceTablesBlock'
import { TextBlock } from '@/components/blocks/TextBlock'

import type { BlockData, BlockRenderProps, PageBlock, PageBlockType } from '@/types/blocks'
import type { ComponentType, ReactNode } from 'react'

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
  consultationPlans: ConsultationPlansBlock,
  feeForms: FeeFormsBlock,
  priceTables: PriceTablesBlock,
  officeDetails: OfficeDetailsBlock,
}

function getAnchor(block: PageBlock): string | null {
  return 'anchor' in block && typeof block.anchor === 'string' && block.anchor ? block.anchor : null
}

export type BlockInsertion = {
  position: number
  content: ReactNode
}

export type RenderBlocksProps = {
  blocks: readonly PageBlock[] | null | undefined
  data: BlockData
  overrides?: BlockOverrides
  hasPageHeading?: boolean
  insertion?: BlockInsertion
}

function isKnownBlockType(type: unknown): type is PageBlockType {
  return typeof type === 'string' && Object.hasOwn(blockComponents, type)
}

export function RenderBlocks({
  blocks,
  data,
  overrides,
  hasPageHeading = false,
  insertion,
}: RenderBlocksProps) {
  if (!blocks?.length) return insertion?.content ?? null
  const components: BlockComponents = { ...blockComponents, ...overrides }

  const insertionIndex = insertion ? Math.min(insertion.position, blocks.length) : null

  return (
    <>
      {insertionIndex === 0 && insertion?.content}
      {blocks.map((block, index) => {
        const insertedAfter = insertionIndex === index + 1 ? insertion?.content : null
        if (!block || !isKnownBlockType(block.blockType)) {
          return insertedAfter ? (
            <Fragment key={`wstawka-${index}`}>{insertedAfter}</Fragment>
          ) : null
        }
        const Component = components[block.blockType] as ComponentType<
          BlockRenderProps<PageBlockType>
        >
        const anchor = getAnchor(block)
        return (
          <Fragment key={block.id ?? `${block.blockType}-${index}`}>
            {anchor && <div id={anchor} />}
            <Component
              block={block}
              data={data}
              isFirst={index === 0 && !hasPageHeading}
              headingId={`blok-${index + 1}`}
            />
            {insertedAfter}
          </Fragment>
        )
      })}
    </>
  )
}
