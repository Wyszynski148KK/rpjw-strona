import { Link } from '@payloadcms/ui'

import { meetingTypeLabels, paymentStatuses, StatusPill } from '@/components/admin/StatusPill'
import { formatMeetingDate } from '@/lib/utils/panelDates'

import styles from '../summaryList.module.css'

import type { Booking } from '@/types/payload-types'

export type UpcomingBookingsProps = { bookings: Booking[]; adminRoute: string }

export function UpcomingBookings({ bookings, adminRoute }: UpcomingBookingsProps) {
  return (
    <section className={`pnl ${styles.panel}`} aria-labelledby="upcoming-bookings">
      <h2 id="upcoming-bookings">Najbliższe spotkania</h2>
      {bookings.length === 0 ? <p className={styles.empty}>Brak zaplanowanych spotkań.</p> : null}
      <ul className={styles.list}>
        {bookings.map(({ id, startAt, clientName, meetingType, paymentStatus }) => (
          <li key={id} className={styles.item}>
            <span>
              <Link href={`${adminRoute}/collections/bookings/${id}`} prefetch={false}>
                {formatMeetingDate(startAt)}
              </Link>
              <span className={styles.details}>
                {clientName} · {meetingTypeLabels[meetingType]}
              </span>
            </span>
            <StatusPill status={paymentStatuses[paymentStatus]} />
          </li>
        ))}
      </ul>
    </section>
  )
}
