import { LinkButton } from '@/components/blocks/LinkButton'
import { RichText } from '@/components/blocks/RichText'
import { Accordion } from '@/components/ui/Accordion'
import { resolveLink } from '@/lib/payload/resolveLink'
import { fixOrphans } from '@/lib/typography/fixOrphans'
import { cx } from '@/lib/utils/cx'

import styles from './ConsultationPlansBlock.module.css'

import type { AccordionItem } from '@/components/ui/Accordion'
import type { BlockOf } from '@/types/blocks'
import type { OfficeContact } from '@/types/layout'

export type ConsultationPlan = NonNullable<BlockOf<'consultationPlans'>['plans']>[number]

export type PlanCardProps = {
  plan: ConsultationPlan
  contact: OfficeContact
  titleLevel: 2 | 3
}

const noteTone = {
  warning: styles.warning,
  highlight: styles.highlight,
  info: styles.info,
} as const

function TextList({ items, variant }: { items: { text: string }[]; variant: 'dash' | 'dot' }) {
  return (
    <ul className={cx(styles.list, variant === 'dot' && styles.dotList)}>
      {items.map((item, index) => (
        <li key={index}>{fixOrphans(item.text)}</li>
      ))}
    </ul>
  )
}

export function PlanCard({ plan, contact, titleLevel }: PlanCardProps) {
  const Title = `h${titleLevel}` as const
  const link = resolveLink(plan.button, contact)
  const includes = plan.includes ?? []
  const whenToChoose = plan.whenToChoose ?? []
  const notes = plan.notes ?? []
  const accordionItems: AccordionItem[] = []
  if (includes.length > 0) {
    accordionItems.push({ question: 'Co obejmuje', answer: <TextList items={includes} variant="dash" /> })
  }
  if (whenToChoose.length > 0 || notes.length > 0) {
    accordionItems.push({
      question: 'Kiedy wybrać i warunki',
      answer: (
        <>
          {whenToChoose.length > 0 && <TextList items={whenToChoose} variant="dot" />}
          {notes.map((note, index) => (
            <RichText
              key={note.id ?? index}
              data={note.text}
              className={cx(styles.note, noteTone[note.tone])}
            />
          ))}
        </>
      ),
    })
  }

  return (
    <article className={cx(styles.plan, plan.featured && styles.featured)}>
      {plan.badge && <p className={styles.badge}>{fixOrphans(plan.badge)}</p>}
      <Title className={cx('h3', styles.name)}>{fixOrphans(plan.name)}</Title>
      <p className={styles.price}>{fixOrphans(plan.price)}</p>
      {plan.priceNote && <p className={styles.priceNote}>{fixOrphans(plan.priceNote)}</p>}
      {accordionItems.length > 0 && (
        <Accordion items={accordionItems} size="compact" className={styles.accordion} />
      )}
      {link && (
        <LinkButton
          link={link}
          variant={plan.featured ? 'gold' : 'dark'}
          block
          className={styles.button}
        />
      )}
    </article>
  )
}
