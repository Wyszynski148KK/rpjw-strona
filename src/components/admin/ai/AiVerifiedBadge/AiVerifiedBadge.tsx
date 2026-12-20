'use client'

import { useFormFields } from '@payloadcms/ui'

import { cx } from '@/lib/utils/cx'

import styles from './AiVerifiedBadge.module.css'

import type { DefaultCellComponentProps } from 'payload'

type BadgeProps = { verified: boolean }

function Badge({ verified }: BadgeProps) {
  return (
    <span className={cx(styles.badge, verified ? styles.verified : styles.unverified)}>
      {verified ? 'AI – sprawdzone' : 'AI – do sprawdzenia'}
    </span>
  )
}

export function AiVerifiedBadge() {
  const generated = useFormFields(([fields]) => Boolean(fields.aiGenerated?.value))
  const verified = useFormFields(([fields]) => Boolean(fields.aiVerified?.value))
  if (!generated) return null

  return (
    <div className={styles.status}>
      <Badge verified={verified} />
      {verified ? null : (
        <p className={styles.info}>
          Część tekstu przygotowała AI. Przeczytaj go i zaznacz „Treść sprawdzona” – bez tego nie
          zadziała publikacja, także zaplanowana.
        </p>
      )}
    </div>
  )
}

export type AiVerifiedCellProps = Pick<DefaultCellComponentProps, 'cellData' | 'rowData'>

export function AiVerifiedCell({ cellData, rowData }: AiVerifiedCellProps) {
  return rowData?.aiGenerated ? <Badge verified={Boolean(cellData)} /> : <span>–</span>
}
