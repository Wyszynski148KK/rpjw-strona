import { BlockHead } from '@/components/blocks/BlockHead'
import { RichText } from '@/components/blocks/RichText'
import { JsonLd } from '@/components/seo/JsonLd'
import { Accordion } from '@/components/ui/Accordion'
import { Reveal } from '@/components/ui/Reveal'
import { Section } from '@/components/ui/Section'
import { fixOrphans } from '@/lib/typography/fixOrphans'
import { extractPlainText } from '@/lib/utils/readingStats'

import { buildFaqJsonLd } from './buildFaqJsonLd'
import styles from './FaqBlock.module.css'
import { HelperText } from './HelperText'

import type { BlockRenderProps } from '@/types/blocks'

export function FaqBlock({ block, data, headingId }: BlockRenderProps<'faq'>) {
  const groups = (block.groups ?? []).filter((group) => group.questions?.length)
  if (groups.length === 0) return null
  const entries = groups.flatMap((group) =>
    (group.questions ?? []).map((item) => ({
      question: item.question,
      answer: extractPlainText(item.answer),
    })),
  )
  const jsonLd = buildFaqJsonLd(entries)

  return (
    <Section aria-labelledby={block.heading ? headingId : undefined}>
      <div className={styles.grid}>
        <Reveal>
          <BlockHead eyebrow={block.eyebrow} heading={block.heading} headingId={headingId} flush />
          {block.helperText && (
            <HelperText
              text={block.helperText}
              tokens={data.site.tokens}
              className={`muted ${styles.helper}`}
            />
          )}
        </Reveal>
        <div>
          {groups.map((group) => (
            <Accordion
              key={group.id ?? group.name}
              title={group.name || undefined}
              titleLevel={block.heading ? 3 : 2}
              items={(group.questions ?? []).map((item) => ({
                question: fixOrphans(item.question),
                answer: <RichText data={item.answer} />,
              }))}
            />
          ))}
        </div>
      </div>
      {jsonLd && <JsonLd data={jsonLd} />}
    </Section>
  )
}
