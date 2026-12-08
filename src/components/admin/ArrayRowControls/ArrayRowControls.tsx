'use client'

import { useForm, useFormFields, useRowLabel } from '@payloadcms/ui'

import { cx } from '@/lib/utils/cx'

import { getArrayRowCount } from '../ArrayCountLabel'
import styles from './ArrayRowControls.module.css'
import { getParentPath, getRowTitle } from './getRowTitle'

import type { MouseEvent } from 'react'

export function ArrayRowControls() {
  const { data, path, rowNumber = 0 } = useRowLabel<unknown>()
  const { moveFieldRow, removeFieldRow, setModified } = useForm()
  const parentPath = getParentPath(path)
  const rowCount = useFormFields(([fields]) => getArrayRowCount(fields[parentPath]))
  const position = rowNumber + 1
  const title = getRowTitle(data) || 'Nowy element'

  const handle = (action: () => void) => (event: MouseEvent<HTMLButtonElement>) => {
    event.preventDefault()
    event.stopPropagation()
    action()
    setModified(true)
  }

  return (
    <span className={styles.row}>
      <span className={styles.number}>{position}.</span>
      <span className={styles.title}>{title}</span>
      <span className={styles.actions}>
        <button
          type="button"
          className={styles.button}
          aria-label={`Przesuń element ${position} w górę`}
          disabled={rowNumber === 0}
          onClick={handle(() =>
            moveFieldRow({
              path: parentPath,
              moveFromIndex: rowNumber,
              moveToIndex: rowNumber - 1,
            }),
          )}
        >
          ↑
        </button>
        <button
          type="button"
          className={styles.button}
          aria-label={`Przesuń element ${position} w dół`}
          disabled={rowNumber >= rowCount - 1}
          onClick={handle(() =>
            moveFieldRow({
              path: parentPath,
              moveFromIndex: rowNumber,
              moveToIndex: rowNumber + 1,
            }),
          )}
        >
          ↓
        </button>
        <button
          type="button"
          className={cx(styles.button, styles.remove)}
          aria-label={`Usuń element ${position}`}
          onClick={handle(() => removeFieldRow({ path: parentPath, rowIndex: rowNumber }))}
        >
          ✕
        </button>
      </span>
    </span>
  )
}
