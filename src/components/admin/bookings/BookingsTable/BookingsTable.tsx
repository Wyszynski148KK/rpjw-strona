import { Link } from '@payloadcms/ui'

import {
  bookingStatuses,
  meetingTypeLabels,
  paymentStatuses,
  StatusPill,
} from '@/components/admin/StatusPill'
import { formatMeetingDate } from '@/lib/utils/panelDates'

import { ConfirmBookingButton } from '../ConfirmBookingButton'
import styles from './BookingsTable.module.css'

import type { Booking } from '@/types/payload-types'

export type BookingsTableProps = { bookings: Booking[]; path: string }

function BookingPlace({ location }: Pick<Booking, 'location'>) {
  if (!location) return <>–</>
  if (!/^https:\/\//.test(location)) return <>{location}</>
  return (
    <a className="txt-a" href={location} target="_blank" rel="noopener noreferrer">
      {location.includes('meet.google.com') ? 'Link Meet' : 'Link do spotkania'}
    </a>
  )
}

export function BookingsTable({ bookings, path }: BookingsTableProps) {
  if (bookings.length === 0) return <p className="pnl tbl-empty">Brak spotkań tego rodzaju.</p>
  return (
    <div className="pnl scroll-x">
      <table className={`tbl ${styles.table}`}>
        <thead>
          <tr>
            <th scope="col">Termin</th>
            <th scope="col">Klient</th>
            <th scope="col">Spotkanie</th>
            <th scope="col">Miejsce / link</th>
            <th scope="col">Płatność</th>
            <th scope="col">Status</th>
          </tr>
        </thead>
        <tbody>
          {bookings.map((booking) => (
            <tr key={booking.id}>
              <td data-l="Termin">
                <Link href={`${path}/${booking.id}`} prefetch={false}>
                  {formatMeetingDate(booking.startAt)}
                </Link>
              </td>
              <td data-l="Klient">{booking.clientName}</td>
              <td data-l="Spotkanie">{meetingTypeLabels[booking.meetingType]}</td>
              <td data-l="Miejsce / link">
                <BookingPlace location={booking.location} />
              </td>
              <td data-l="Płatność">
                <StatusPill status={paymentStatuses[booking.paymentStatus]} />
              </td>
              <td data-l="Status">
                <span className={styles.status}>
                  <StatusPill status={bookingStatuses[booking.status]} />
                  {booking.status === 'pending' ? (
                    <ConfirmBookingButton id={booking.id} clientName={booking.clientName} />
                  ) : null}
                </span>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
