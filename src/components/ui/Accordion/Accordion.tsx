import { cx } from '@/lib/utils/cx'

import styles from './Accordion.module.css'

import type { ReactNode } from 'react'

export type AccordionItem = {
  question: string
  answer: ReactNode
}

export type AccordionProps = {
  items: AccordionItem[]
  title?: string
  titleLevel?: 2 | 3 | 4
  className?: string
  size?: 'default' | 'compact'
}

export function Accordion({
  items,
  title,
  titleLevel = 3,
  className,
  size = 'default',
}: AccordionProps) {
  const Title = `h${titleLevel}` as const
  return (
    <>
      {title && <Title className={styles.groupTitle}>{title}</Title>}
      <div className={cx(styles.accordion, size === 'compact' && styles.compact, className)}>
        {items.map((item) => (
          <details key={item.question} className={styles.item}>
            <summary className={styles.summary}>
              {item.question}
              <span className={styles.sign} aria-hidden="true" />
            </summary>
            <div className={styles.answer}>
              {typeof item.answer === 'string' ? <p>{item.answer}</p> : item.answer}
            </div>
          </details>
        ))}
      </div>
    </>
  )
}
