import { fixOrphans } from '@/lib/typography/fixOrphans'
import { replaceSettingsTokens } from '@/lib/utils/settingsTokens'

import { CustomCards } from './CustomCards'
import { LatestPostsCards } from './LatestPostsCards'
import { LettersCards } from './LettersCards'
import { PrinciplesCards } from './PrinciplesCards'
import { SpecializationCards } from './SpecializationCards'
import { StepsCards } from './StepsCards'

import type { CardsVariantProps } from './types'
import type { BlockRenderProps } from '@/types/blocks'
import type { ComponentType } from 'react'

type CardsSource = BlockRenderProps<'cards'>['block']['source']

const variants: Record<CardsSource, ComponentType<CardsVariantProps>> = {
  letters: LettersCards,
  principles: PrinciplesCards,
  specializations: SpecializationCards,
  steps: StepsCards,
  latestPosts: LatestPostsCards,
  custom: CustomCards,
}

export type CardsBlockProps = BlockRenderProps<'cards'>

export function CardsBlock(props: CardsBlockProps) {
  const Variant = variants[props.block.source] ?? CustomCards
  const format = (text: string) => fixOrphans(replaceSettingsTokens(text, props.data.site.tokens))
  return <Variant {...props} format={format} />
}
