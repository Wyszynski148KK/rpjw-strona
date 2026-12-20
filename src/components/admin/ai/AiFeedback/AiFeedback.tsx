import { aiVerificationNotice } from '@/config/ai'

import styles from './AiFeedback.module.css'

export type AiFeedbackProps = {
  error?: string | null
  warnings?: string[]
}

export function AiFeedback({ error, warnings = [] }: AiFeedbackProps) {
  return (
    <>
      {error ? (
        <p className={styles.error} role="alert">
          {error}
        </p>
      ) : null}
      {warnings.length > 0 ? (
        <ul className={styles.warnings} role="status">
          {warnings.map((warning) => (
            <li key={warning}>{warning}</li>
          ))}
        </ul>
      ) : null}
    </>
  )
}

export function AiVerificationNotice() {
  return <p className={styles.notice}>{aiVerificationNotice}</p>
}
