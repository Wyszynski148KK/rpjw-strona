import { Button } from '@/components/ui/Button'
import { formatPhone, toTelHref } from '@/lib/utils/contact'

import styles from './BookingFallback.module.css'

export type BookingFallbackProps = {
  bookingUrl: string
  phone: string
}

export function BookingFallback({ bookingUrl, phone }: BookingFallbackProps) {
  return (
    <div className={styles.fallback} data-testid="booking-fallback">
      <strong className={styles.title}>Kalendarz rezerwacji nie wczytał się</strong>
      <p className={styles.text}>
        Termin możesz zarezerwować bezpośrednio w Cal.com albo umówić spotkanie telefonicznie.
      </p>
      <div className={styles.actions}>
        <Button href={bookingUrl} icon="calendar" target="_blank" rel="noopener">
          Zarezerwuj termin w Cal.com
        </Button>
        {phone && (
          <Button href={toTelHref(phone)} variant="line">
            Zadzwoń: {formatPhone(phone, { withCountryCode: true })}
          </Button>
        )}
      </div>
    </div>
  )
}
