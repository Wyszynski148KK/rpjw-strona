import { Button } from '@/components/ui/Button'
import { bookingPagePath } from '@/lib/seo/paths'
import { formatPhone, toTelHref } from '@/lib/utils/contact'

import styles from './ConsultationCta.module.css'

export type ConsultationCtaProps = {
  phone: string
}

export function ConsultationCta({ phone }: ConsultationCtaProps) {
  return (
    <section className={styles.cta} data-tone="dark" aria-labelledby="konsultacja-naglowek">
      <span className={`eyebrow ${styles.eyebrow}`}>Konsultacja</span>
      <h2 className="h3" id="konsultacja-naglowek">
        Umów spotkanie w tej sprawie
      </h2>
      <p className={styles.text}>
        Opowiedz o swojej sytuacji – wspólnie sprawdzimy dokumenty i możliwe kroki. Online przez
        Google Meet albo w kancelarii.
      </p>
      <div className={styles.actions}>
        <Button href={bookingPagePath}>Umów spotkanie</Button>
        {phone && (
          <Button href={toTelHref(phone)} variant="goldline">
            Zadzwoń: {formatPhone(phone)}
          </Button>
        )}
      </div>
    </section>
  )
}
