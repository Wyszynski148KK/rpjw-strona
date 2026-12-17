import { BlockHead } from '@/components/blocks/BlockHead'
import { Section } from '@/components/ui/Section'
import { fixOrphans } from '@/lib/typography/fixOrphans'

import styles from './ConsultationPlansBlock.module.css'
import { PlanCard } from './PlanCard'

import type { BlockRenderProps } from '@/types/blocks'

export type ConsultationPlansBlockProps = BlockRenderProps<'consultationPlans'>

export function ConsultationPlansBlock({ block, data, headingId }: ConsultationPlansBlockProps) {
  const plans = block.plans ?? []
  if (plans.length === 0) return null

  return (
    <Section tone="paper" aria-labelledby={block.heading ? headingId : undefined}>
      <BlockHead
        eyebrow={fixOrphans(block.eyebrow)}
        heading={fixOrphans(block.heading)}
        headingId={headingId}
      />
      <div className={styles.grid}>
        {plans.map((plan) => (
          <PlanCard
            key={plan.id ?? plan.name}
            plan={plan}
            contact={data.site.contact}
            titleLevel={block.heading ? 3 : 2}
          />
        ))}
      </div>
      {block.commonNote && <p className={styles.common}>{fixOrphans(block.commonNote)}</p>}
    </Section>
  )
}
