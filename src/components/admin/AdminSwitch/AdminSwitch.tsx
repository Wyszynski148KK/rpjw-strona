import styles from './AdminSwitch.module.css'

import type { ButtonHTMLAttributes } from 'react'

export type AdminSwitchProps = Omit<
  ButtonHTMLAttributes<HTMLButtonElement>,
  'type' | 'role' | 'aria-checked'
> & { checked: boolean }

export function AdminSwitch({ checked, ...rest }: AdminSwitchProps) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      className={styles.switch}
      {...rest}
    />
  )
}
