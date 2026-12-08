'use client'

import { cx } from '@/lib/utils/cx'

import styles from './Input.module.css'
import { useControlProps } from './useControlProps'

import type { InputHTMLAttributes, Ref } from 'react'

export type InputProps = InputHTMLAttributes<HTMLInputElement> & {
  invalid?: boolean
  ref?: Ref<HTMLInputElement>
}

export function Input({ invalid, className, type = 'text', ...rest }: InputProps) {
  const { isInvalid, controlProps } = useControlProps(rest, invalid)
  return (
    <input type={type} className={cx(styles.control, isInvalid && styles.invalid, className)} {...controlProps} />
  )
}
