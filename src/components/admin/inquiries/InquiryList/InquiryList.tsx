import { Link } from '@payloadcms/ui'

import { inquiryStatuses, StatusPill } from '@/components/admin/StatusPill'
import { formatPanelDate } from '@/lib/utils/panelDates'

import styles from './InquiryList.module.css'

import type { Inquiry } from '@/types/payload-types'

export type InquiryListProps = {
  inquiries: Inquiry[]
  selectedId?: number
  hrefFor: (id: number) => string
}

export function InquiryList({ inquiries, selectedId, hrefFor }: InquiryListProps) {
  return (
    <ul className={`pnl ${styles.list}`} aria-label="Lista zapytań">
      {inquiries.map(({ id, name, topic, status, createdAt }) => (
        <li key={id}>
          <Link
            href={hrefFor(id)}
            prefetch={false}
            className={styles.item}
            aria-current={id === selectedId ? 'true' : undefined}
          >
            <span className={styles.header}>
              <strong>{name}</strong>
              <StatusPill status={inquiryStatuses[status]} />
            </span>
            <span className={styles.meta}>
              {topic || 'Bez tematu'} · {formatPanelDate(createdAt)}
            </span>
          </Link>
        </li>
      ))}
      {inquiries.length === 0 ? <li className={styles.empty}>Brak zapytań w tym widoku.</li> : null}
    </ul>
  )
}
