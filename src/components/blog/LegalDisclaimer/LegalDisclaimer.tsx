import { fixOrphans } from '@/lib/typography/fixOrphans'
import { cx } from '@/lib/utils/cx'

import styles from './LegalDisclaimer.module.css'

export const legalDisclaimerText =
  'Artykuł ma charakter informacyjny i nie stanowi porady prawnej. Stan prawny na dzień publikacji.'

export type LegalDisclaimerProps = {
  className?: string
}

export function LegalDisclaimer({ className }: LegalDisclaimerProps) {
  return (
    <p role="note" className={cx(styles.note, className)}>
      {fixOrphans(legalDisclaimerText)}
    </p>
  )
}
