import { IconCircle } from '@/components/ui/IconCircle'

import styles from './QuickContactForm.module.css'

import type { Ref } from 'react'

export type QuickContactSuccessProps = {
  headingRef?: Ref<HTMLHeadingElement>
}

export function QuickContactSuccess({ headingRef }: QuickContactSuccessProps) {
  return (
    <div className={styles.success} role="status">
      <IconCircle name="check" size="lg" status="success" />
      <h3 className="h3" ref={headingRef} tabIndex={-1}>
        Dziękuję za wiadomość
      </h3>
      <p className={styles.successText}>
        Odpowiem w ciągu jednego dnia roboczego. Jeśli sprawa jest pilna, zadzwoń.
      </p>
    </div>
  )
}
