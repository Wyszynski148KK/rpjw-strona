import { Container } from '@/components/ui/Container'
import { cx } from '@/lib/utils/cx'

import styles from './Section.module.css'

import type { HTMLAttributes, ReactNode } from 'react'

export type SectionTone = 'white' | 'paper' | 'ink' | 'navy'

export type SectionProps = HTMLAttributes<HTMLElement> & {
  tone?: SectionTone
  as?: 'section' | 'div' | 'aside'
  contained?: boolean
  children: ReactNode
}

const darkTones: SectionTone[] = ['ink', 'navy']

export function Section({
  tone = 'white',
  as: Element = 'section',
  contained = true,
  className,
  children,
  ...rest
}: SectionProps) {
  return (
    <Element
      className={cx(styles.section, styles[tone], className)}
      data-tone={darkTones.includes(tone) ? 'dark' : 'light'}
      {...rest}
    >
      {contained ? <Container>{children}</Container> : children}
    </Element>
  )
}

export type SectionHeadProps = {
  children: ReactNode
  description?: ReactNode
  className?: string
}

export function SectionHead({ children, description, className }: SectionHeadProps) {
  return (
    <div className={cx(styles.head, className)}>
      {children}
      {description && <p className={styles.headDescription}>{description}</p>}
    </div>
  )
}
