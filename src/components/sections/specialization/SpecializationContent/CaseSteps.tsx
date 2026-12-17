import { formatStepNumber } from '@/components/ui/Steps'
import { fixOrphans } from '@/lib/typography/fixOrphans'

import styles from './SpecializationContent.module.css'

import type { Specialization } from '@/types/payload-types'

export type CaseStepsProps = {
  steps: NonNullable<Specialization['steps']>
}

export function CaseSteps({ steps }: CaseStepsProps) {
  return (
    <ol className={styles.steps}>
      {steps.map((step, index) => (
        <li key={step.id ?? step.title} className={styles.step}>
          <span className={styles.stepNumber} aria-hidden="true">
            {formatStepNumber(index)}
          </span>
          <span>
            <strong className={styles.stepTitle}>{fixOrphans(step.title)}</strong>
            {step.description && <span className="muted">{fixOrphans(step.description)}</span>}
          </span>
        </li>
      ))}
    </ol>
  )
}
