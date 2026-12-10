import { SectionHead } from '@/components/ui/Section'
import { cx } from '@/lib/utils/cx'

import styles from './BlockHead.module.css'

export type BlockHeadProps = {
  eyebrow?: string | null
  heading?: string | null
  subtitle?: string | null
  headingId?: string
  className?: string
  flush?: boolean
}

export function BlockHead({
  eyebrow,
  heading,
  subtitle,
  headingId,
  className,
  flush = false,
}: BlockHeadProps) {
  if (!eyebrow && !heading && !subtitle) return null
  return (
    <SectionHead
      description={subtitle || undefined}
      className={cx(flush && styles.flush, className)}
    >
      {eyebrow && <span className="eyebrow">{eyebrow}</span>}
      {heading && (
        <h2 className="h2" id={headingId}>
          {heading}
        </h2>
      )}
    </SectionHead>
  )
}
