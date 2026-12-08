import { Icon } from '@/components/ui/Icon'

import styles from './BackToTop.module.css'

export type BackToTopProps = {
  targetId?: string
}

export function BackToTop({ targetId = 'top' }: BackToTopProps) {
  return (
    <a className={styles.button} href={`#${targetId}`} aria-label="Przewiń do góry">
      <Icon name="arrow-up" />
    </a>
  )
}
