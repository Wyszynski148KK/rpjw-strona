import { Button } from '@/components/ui/Button'
import { toTelHref } from '@/lib/utils/contact'

import styles from './StickyMobileCta.module.css'

import type { LayoutLink } from '@/types/layout'

export type StickyMobileCtaProps = {
  phone: string
  cta: LayoutLink | null
}

export function StickyMobileCta({ phone, cta }: StickyMobileCtaProps) {
  if (!phone && !cta) return null
  return (
    <div className={styles.bar} data-tone="dark">
      {phone && (
        <Button href={toTelHref(phone)} variant="line" icon="phone" className={styles.action}>
          Zadzwoń
        </Button>
      )}
      {cta && (
        <Button href={cta.href} className={styles.action}>
          {cta.label}
        </Button>
      )}
    </div>
  )
}
