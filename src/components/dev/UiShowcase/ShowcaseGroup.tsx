import { Container } from '@/components/ui/Container'
import { Heading } from '@/components/ui/Heading'
import { cx } from '@/lib/utils/cx'

import styles from './UiShowcase.module.css'

import type { ReactNode } from 'react'

type ShowcaseGroupProps = {
  id: string
  title: string
  tone?: 'light' | 'dark' | 'navy'
  children: ReactNode
}

const toneClass = {
  light: undefined,
  dark: styles.groupDark,
  navy: styles.groupNavy,
} as const

export function ShowcaseGroup({ id, title, tone = 'light', children }: ShowcaseGroupProps) {
  return (
    <section
      id={id}
      aria-labelledby={`${id}-title`}
      className={cx(styles.group, toneClass[tone])}
      data-tone={tone === 'light' ? 'light' : 'dark'}
    >
      <Container>
        <Heading level={2} size="h3" id={`${id}-title`} className={styles.groupTitle}>
          {title}
        </Heading>
        {children}
      </Container>
    </section>
  )
}

export function ShowcaseLabel({ children }: { children: ReactNode }) {
  return <span className={styles.label}>{children}</span>
}
