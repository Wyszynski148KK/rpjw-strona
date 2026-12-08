'use client'

import { useFormFields } from '@payloadcms/ui'

import { getArrayRowCount } from '../ArrayCountLabel'
import styles from './EmptyArrayNotice.module.css'

export type EmptyArrayNoticeProps = {
  path?: string
  description?: string
}

export const emptyArrayMessage = 'Ta sekcja jest pusta – dodaj pierwszy element.'

export function EmptyArrayNotice({ path = '', description }: EmptyArrayNoticeProps) {
  const count = useFormFields(([fields]) => getArrayRowCount(fields[path]))
  if (!description && count > 0) return null
  return (
    <div className={styles.notice}>
      {description ? <p className={styles.description}>{description}</p> : null}
      {count === 0 ? <p className={styles.empty}>{emptyArrayMessage}</p> : null}
    </div>
  )
}
