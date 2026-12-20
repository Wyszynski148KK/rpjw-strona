'use client'

import { useField } from '@payloadcms/ui'

import { aiSampleMaxLength } from '@/config/ai'
import { cx } from '@/lib/utils/cx'
import { formatNumber } from '@/lib/utils/formatNumber'

import styles from './AiSampleCounter.module.css'

export type AiSampleCounterProps = {
  path: string
}

export function AiSampleCounter({ path }: AiSampleCounterProps) {
  const { value } = useField<string>({ path })
  const length = value?.length ?? 0

  return (
    <p className={cx(styles.counter, length > aiSampleMaxLength && styles.tooLong)}>
      {formatNumber(length)} / {formatNumber(aiSampleMaxLength)} znaków
      {length > aiSampleMaxLength ? ' – podziel tekst na dwie próbki' : ''}
    </p>
  )
}
