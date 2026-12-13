import styles from './PostContent.module.css'

import type { ReactNode } from 'react'

export const contentTableLabel = 'Tabela – przewiń w poziomie, aby zobaczyć wszystkie kolumny'

export type ContentTableProps = {
  children: ReactNode
}

export function ContentTable({ children }: ContentTableProps) {
  return (
    <div className={styles.tableScroll} role="region" aria-label={contentTableLabel} tabIndex={0}>
      <table className={styles.table}>
        <tbody>{children}</tbody>
      </table>
    </div>
  )
}
