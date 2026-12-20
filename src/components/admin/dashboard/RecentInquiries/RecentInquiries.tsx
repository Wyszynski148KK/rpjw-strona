import { Link } from '@payloadcms/ui'

import { inquiryStatuses, StatusPill } from '@/components/admin/StatusPill'

import styles from '../summaryList.module.css'

import type { Inquiry } from '@/types/payload-types'

export type RecentInquiriesProps = { inquiries: Inquiry[]; adminRoute: string }

export function RecentInquiries({ inquiries, adminRoute }: RecentInquiriesProps) {
  return (
    <section className={`pnl ${styles.panel}`} aria-labelledby="recent-inquiries">
      <h2 id="recent-inquiries">Ostatnie zapytania</h2>
      {inquiries.length === 0 ? <p className={styles.empty}>Nie ma jeszcze zapytań.</p> : null}
      <ul className={styles.list}>
        {inquiries.map(({ id, name, topic, status }) => (
          <li key={id} className={styles.item}>
            <span>
              <Link href={`${adminRoute}/collections/inquiries?id=${id}`} prefetch={false}>
                {name}
              </Link>
              <span className={styles.details}>{topic || 'Bez tematu'}</span>
            </span>
            <StatusPill status={inquiryStatuses[status]} />
          </li>
        ))}
      </ul>
    </section>
  )
}
