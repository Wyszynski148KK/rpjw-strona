import styles from './ContactForm.module.css'

import type { Ref } from 'react'

export type HoneypotFieldProps = {
  inputRef: Ref<HTMLInputElement>
}

export function HoneypotField({ inputRef }: HoneypotFieldProps) {
  return (
    <div className={styles.honeypot} aria-hidden="true">
      <label>
        Strona internetowa
        <input ref={inputRef} type="text" name="website" tabIndex={-1} autoComplete="off" />
      </label>
    </div>
  )
}
