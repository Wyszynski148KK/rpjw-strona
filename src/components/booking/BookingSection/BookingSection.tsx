import { BookingFallback } from '@/components/booking/BookingFallback'
import { BookingInfo } from '@/components/booking/BookingInfo'
import { CalEmbed } from '@/components/booking/CalEmbed'
import { Section } from '@/components/ui/Section'

import styles from './BookingSection.module.css'

export type BookingSectionProps = {
  calLink: string
  bookingUrl: string
  phone: string
  notes: string | null
}

export function BookingSection({ calLink, bookingUrl, phone, notes }: BookingSectionProps) {
  return (
    <Section id="kalendarz" className={styles.section} aria-label="Kalendarz rezerwacji">
      <div className={styles.inner}>
        <BookingInfo />
        <CalEmbed
          calLink={calLink}
          notes={notes}
          fallback={<BookingFallback bookingUrl={bookingUrl} phone={phone} />}
        />
      </div>
    </Section>
  )
}
