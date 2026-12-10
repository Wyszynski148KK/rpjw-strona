import { RichText } from '@/components/blocks/RichText'
import { TextBlock } from '@/components/blocks/TextBlock'
import { Reveal } from '@/components/ui/Reveal'
import { Section } from '@/components/ui/Section'
import { Tag } from '@/components/ui/Tag'

import styles from './PaymentInfo.module.css'
import { inlineDocument, inlineText, splitPaymentContent } from './splitPaymentContent'

import type { BlockRenderProps } from '@/types/blocks'

export function PaymentInfo(props: BlockRenderProps<'text'>) {
  const { block, headingId } = props
  const { intro, methods, steps } = splitPaymentContent(block.content)
  if (!block.content || (methods.length === 0 && steps.length === 0))
    return <TextBlock {...props} />
  const root = block.content.root

  return (
    <Section tone="ink" aria-labelledby={block.heading ? headingId : undefined}>
      <div className={styles.split}>
        <Reveal>
          {block.eyebrow && <span className="eyebrow">{block.eyebrow}</span>}
          {block.heading && (
            <h2 className={`h2 ${styles.title}`} id={headingId}>
              {block.heading}
            </h2>
          )}
          <RichText data={intro} className={`lead ${styles.lead}`} />
          {methods.length > 0 && (
            <ul className={styles.methods}>
              {methods.map((method) => {
                const label = inlineText(method)
                return (
                  <li key={label}>
                    <Tag className={styles.method}>{label}</Tag>
                  </li>
                )
              })}
            </ul>
          )}
        </Reveal>
        {steps.length > 0 && (
          <Reveal>
            <ol className={styles.steps}>
              {steps.map((step, index) => (
                <li key={index} className={styles.step}>
                  <span className={styles.number} aria-hidden="true">
                    {index + 1}
                  </span>
                  <RichText data={inlineDocument(root, step)} className={styles.stepText} />
                </li>
              ))}
            </ol>
          </Reveal>
        )}
      </div>
    </Section>
  )
}
