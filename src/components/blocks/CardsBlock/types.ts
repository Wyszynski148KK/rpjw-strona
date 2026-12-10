import type { BlockRenderProps } from '@/types/blocks'

export type CardsVariantProps = BlockRenderProps<'cards'> & {
  format: (text: string) => string
}

export type CardItem = NonNullable<CardsVariantProps['block']['items']>[number]
