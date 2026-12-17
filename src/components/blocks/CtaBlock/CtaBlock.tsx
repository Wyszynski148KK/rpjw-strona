import { resolveLinks } from '@/lib/payload/resolveLink'
import { fixOrphans } from '@/lib/typography/fixOrphans'
import { replaceSettingsTokens } from '@/lib/utils/settingsTokens'

import { BannerCta } from './BannerCta'
import { BookingCta } from './BookingCta'

import type { BlockRenderProps } from '@/types/blocks'

export function CtaBlock(props: BlockRenderProps<'cta'>) {
  const links = resolveLinks(props.block.buttons, props.data.site.contact)
  const format = (text: string) => fixOrphans(replaceSettingsTokens(text, props.data.site.tokens))
  const Variant = props.block.variant === 'booking' ? BookingCta : BannerCta
  return <Variant {...props} links={links} format={format} />
}
