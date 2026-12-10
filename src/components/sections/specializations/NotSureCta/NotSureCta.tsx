import { Button } from '@/components/ui/Button'
import { Container } from '@/components/ui/Container'
import { bookingPagePath } from '@/lib/seo/paths'
import { formatPhone, toTelHref } from '@/lib/utils/contact'

import styles from './NotSureCta.module.css'

export type NotSureCtaProps = {
  phone: string
}

export function NotSureCta({ phone }: NotSureCtaProps) {
  return (
    <section className={styles.cta} data-tone="dark" aria-labelledby="nie-wiesz-naglowek">
      <Container className={styles.inner}>
        <div className={styles.text}>
          <h2 className={`h3 ${styles.title}`} id="nie-wiesz-naglowek">
            Nie wiesz, do której kategorii pasuje Twoja sprawa?
          </h2>
          <p className={styles.lead}>
            Nic nie szkodzi. Opisz ją krótko przy rezerwacji albo zadzwoń – ustalimy to razem.
          </p>
        </div>
        <div className={styles.actions}>
          <Button href={bookingPagePath}>Umów spotkanie</Button>
          {phone && (
            <Button href={toTelHref(phone)} variant="goldline">
              Zadzwoń: {formatPhone(phone)}
            </Button>
          )}
        </div>
      </Container>
    </section>
  )
}
