import { BackToTop } from '@/components/layout/BackToTop'
import { StickyMobileCta } from '@/components/layout/StickyMobileCta'

import styles from './Dock.module.css'

import type { LayoutLink } from '@/types/layout'

export type DockProps = {
  phone: string
  cta: LayoutLink | null
}

export function Dock({ phone, cta }: DockProps) {
  return (
    <div className={styles.dock}>
      <BackToTop />
      <StickyMobileCta phone={phone} cta={cta} />
    </div>
  )
}
