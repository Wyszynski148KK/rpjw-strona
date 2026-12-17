import { fixOrphans } from '@/lib/typography/fixOrphans'

import styles from './PriceTablesBlock.module.css'

import type { PriceTableData } from './types'

export type PriceTableProps = {
  table: PriceTableData
  headingId: string
  headingLevel: 2 | 3
}

export function PriceTable({ table, headingId, headingLevel }: PriceTableProps) {
  const columns = table.columns ?? []
  const rows = table.rows ?? []
  if (columns.length === 0 || rows.length === 0) return null
  const Title = `h${headingLevel}` as const
  const valueColumns = columns.length - 1

  return (
    <div className={styles.tableBlock}>
      {table.heading && (
        <Title id={headingId} className={`h3 ${styles.subheading}`}>
          {fixOrphans(table.heading)}
        </Title>
      )}
      <div
        className={styles.tableWrap}
        role="region"
        tabIndex={0}
        aria-labelledby={table.heading ? headingId : undefined}
        aria-label={table.heading ? undefined : columns[0]?.label}
      >
        <table className={styles.table}>
          <thead>
            <tr>
              {columns.map((column, index) => (
                <th
                  key={column.id ?? index}
                  scope="col"
                  className={index > 0 ? styles.num : undefined}
                >
                  {fixOrphans(column.label)}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map((row, rowIndex) => {
              const values = (row.values ?? []).slice(0, valueColumns)
              const noteSpan = valueColumns - values.length
              return (
                <tr key={row.id ?? rowIndex}>
                  <th scope="row">{fixOrphans(row.label)}</th>
                  {values.map((cell, index) => (
                    <td key={cell.id ?? index} className={styles.num}>
                      {fixOrphans(cell.value)}
                    </td>
                  ))}
                  {noteSpan > 0 && (
                    <td colSpan={noteSpan} className={styles.rowNote}>
                      {fixOrphans(row.note ?? '')}
                    </td>
                  )}
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>
      {table.footnote && <p className={styles.footnote}>{fixOrphans(table.footnote)}</p>}
    </div>
  )
}
