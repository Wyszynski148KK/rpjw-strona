import type { BlockRenderProps } from '@/types/blocks'
import type { LayoutLink } from '@/types/layout'

export type CtaVariantProps = BlockRenderProps<'cta'> & {
  links: LayoutLink[]
  format: (text: string) => string
}
