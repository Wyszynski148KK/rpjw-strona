import { cx } from '@/lib/utils/cx'

import styles from './Steps.module.css'

import type { HeadingLevel } from '@/components/ui/Heading'
import type { ReactNode } from 'react'

export type StepItem = {
  title: string
  description: ReactNode
}

export type StepsProps = {
  items: StepItem[]
  headingLevel?: Exclude<HeadingLevel, 1>
  className?: string
}

export function formatStepNumber(index: number): string {
  return String(index + 1).padStart(2, '0')
}

export function Steps({ items, headingLevel = 3, className }: StepsProps) {
  const Title = `h${headingLevel}` as const
  return (
    <ol className={cx(styles.steps, className)}>
      {items.map((item, index) => (
        <li key={item.title} className={styles.step}>
          <span className={styles.number} aria-hidden="true">
            {formatStepNumber(index)}
          </span>
          <Title className={styles.title}>{item.title}</Title>
          <p className={styles.description}>{item.description}</p>
        </li>
      ))}
    </ol>
  )
}
