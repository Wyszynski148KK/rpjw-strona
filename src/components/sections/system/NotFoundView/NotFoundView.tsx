import { Button } from '@/components/ui/Button'
import { Container } from '@/components/ui/Container'
import { bookingPagePath, specializationsListPath } from '@/lib/seo/paths'

import styles from './NotFoundView.module.css'

export function NotFoundView() {
  return (
    <>
      <header className={styles.header} data-tone="dark">
        <Container className={styles.inner}>
          <span className={styles.code} aria-hidden="true">
            404
          </span>
          <h1 className="h1">Tej strony nie ma w aktach</h1>
          <p className={`lead ${styles.lead}`}>
            Adres mógł się zmienić albo strona została usunięta. Skorzystaj z wyszukiwarki lub
            przejdź do jednej z poniższych stron.
          </p>
        </Container>
      </header>
      <section className={styles.links} aria-label="Przydatne strony">
        <Container className={styles.inner}>
          <div className={styles.actions}>
            <Button href="/" variant="line">
              Strona główna
            </Button>
            <Button href={specializationsListPath} variant="line">
              Specjalizacje
            </Button>
            <Button href={bookingPagePath}>Umów spotkanie</Button>
          </div>
        </Container>
      </section>
    </>
  )
}
