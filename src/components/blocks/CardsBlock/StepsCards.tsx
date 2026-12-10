import { BlockHead } from '@/components/blocks/BlockHead'
import { Reveal } from '@/components/ui/Reveal'
import { Section } from '@/components/ui/Section'
import { Steps } from '@/components/ui/Steps'

import type { CardsVariantProps } from './types'

export function StepsCards({ block, headingId, format }: CardsVariantProps) {
  const items = (block.items ?? []).map((item) => ({
    title: format(item.title),
    description: item.text ? format(item.text) : '',
  }))
  if (items.length === 0) return null

  return (
    <Section aria-labelledby={block.heading ? headingId : undefined}>
      <BlockHead
        eyebrow={block.eyebrow}
        heading={block.heading}
        subtitle={block.subtitle}
        headingId={headingId}
      />
      <Reveal>
        <Steps items={items} headingLevel={block.heading ? 3 : 2} />
      </Reveal>
    </Section>
  )
}
