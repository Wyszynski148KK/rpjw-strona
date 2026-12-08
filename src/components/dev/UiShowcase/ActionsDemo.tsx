import { Button } from '@/components/ui/Button'
import { ContactLink } from '@/components/ui/ContactLink'
import { CopyButton } from '@/components/ui/CopyButton'
import { TextLink } from '@/components/ui/TextLink'

import { ShowcaseLabel } from './ShowcaseGroup'
import styles from './UiShowcase.module.css'

export const sampleEmail = 'kancelaria@example.pl'
export const samplePhone = '600100200'

export function ButtonsRow({ onDark = false }: { onDark?: boolean }) {
  return (
    <>
      <ShowcaseLabel>Warianty</ShowcaseLabel>
      <div className={styles.row}>
        <Button href="/dev/ui#przyciski" icon="calendar">
          Umów spotkanie
        </Button>
        <Button variant="line" icon="phone">
          Zadzwoń
        </Button>
        {onDark ? (
          <Button variant="goldline">Zobacz specjalizacje</Button>
        ) : (
          <Button variant="dark">Wszystkie wpisy</Button>
        )}
      </div>
      <ShowcaseLabel>Rozmiar sm, stan loading, disabled</ShowcaseLabel>
      <div className={styles.row}>
        <Button size="sm" variant="line">
          Odrzuć wszystkie
        </Button>
        <Button size="sm">Akceptuję wszystkie</Button>
        <Button loading loadingLabel="Wysyłanie…">
          Wyślij wiadomość
        </Button>
        <Button disabled variant="line">
          Niedostępny
        </Button>
      </div>
    </>
  )
}

export function ActionsDemo() {
  return (
    <div className={styles.stack}>
      <ButtonsRow />
      <ShowcaseLabel>Block</ShowcaseLabel>
      <Button block>Wyślij wiadomość</Button>
      <ShowcaseLabel>CopyButton i Toast</ShowcaseLabel>
      <div className={styles.row}>
        <CopyButton value={sampleEmail} label="Kopiuj adres e-mail" successMessage="Skopiowano adres e-mail" />
        <CopyButton value="https://rpjw.pl/blog" label="Kopiuj link" size="sm">
          Kopiuj link
        </CopyButton>
      </div>
      <ShowcaseLabel>TextLink i ContactLink</ShowcaseLabel>
      <div className={styles.row}>
        <TextLink href="/dev/ui#linki">Link z podkreśleniem od lewej</TextLink>
        <TextLink href="/dev/ui#linki" variant="inline">
          link w treści
        </TextLink>
        <ContactLink type="phone" value={samplePhone} withCountryCode />
        <ContactLink type="email" value={sampleEmail} subject="Zapytanie ze strony rpjw.pl" />
      </div>
    </div>
  )
}
