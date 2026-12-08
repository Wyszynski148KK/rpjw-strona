'use client'

import { controlStyles, useControlProps } from '@/components/ui/Input'
import { cx } from '@/lib/utils/cx'

import type { Ref, TextareaHTMLAttributes } from 'react'

export type TextareaProps = TextareaHTMLAttributes<HTMLTextAreaElement> & {
  invalid?: boolean
  ref?: Ref<HTMLTextAreaElement>
}

export function Textarea({ invalid, className, ...rest }: TextareaProps) {
  const { isInvalid, controlProps } = useControlProps(rest, invalid)
  return (
    <textarea
      className={cx(controlStyles.control, controlStyles.textarea, isInvalid && controlStyles.invalid, className)}
      {...controlProps}
    />
  )
}
