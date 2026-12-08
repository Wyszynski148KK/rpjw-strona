import { Accordion } from '@/components/ui/Accordion'
import { Breadcrumbs } from '@/components/ui/Breadcrumbs'
import { CheckList } from '@/components/ui/CheckList'
import { FramedPhoto } from '@/components/ui/FramedPhoto'
import { Placeholder } from '@/components/ui/Placeholder'
import { Reveal } from '@/components/ui/Reveal'
import { Skeleton } from '@/components/ui/Skeleton'
import { Spinner } from '@/components/ui/Spinner'
import { Steps } from '@/components/ui/Steps'
import { Tag } from '@/components/ui/Tag'
import { Tile } from '@/components/ui/Tile'

import { ShowcaseLabel } from './ShowcaseGroup'
import styles from './UiShowcase.module.css'

const stepItems = [
  { title: 'Rezerwacja terminu', description: 'Wybierz dogodny dla siebie termin i formę spotkania.' },
  { title: 'Analizuję Twoją sytuację', description: 'Przed spotkaniem zapoznaję się z opisem sprawy.' },
  { title: 'Plan działania', description: 'Przedstawiam możliwe rozwiązania i ustalamy plan.' },
  { title: 'Prowadzę Twoją sprawę', description: 'Sporządzam pisma i informuję Cię na bieżąco.' },
]

const faqItems = [
  { question: 'Czy konsultacja może odbyć się online?', answer: 'Tak. Spotkanie online możesz umówić samodzielnie.' },
  { question: 'Co jeśli muszę zmienić termin?', answer: 'Termin możesz zmienić z poziomu potwierdzenia rezerwacji.' },
]

export function TilesDemo() {
  return (
    <div className={styles.grid}>
      <Reveal>
        <Tile
          href="/dev/ui#kafelki"
          icon="spory-z-bankami"
          title="Spory z bankami"
          tag="Banki"
          description="Przykładowy opis specjalizacji przycinany do sześciu linii na kafelku."
        />
      </Reveal>
      <Reveal>
        <Tile href="/dev/ui#kafelki" icon="umowy" title="Umowy" description="Drugi kafelek z ikoną specjalizacji." />
      </Reveal>
      <Reveal>
        <Tile href="/dev/ui#kafelki" icon="prawo-karne" title="Prawo karne" description="Trzeci kafelek (Reveal)." />
      </Reveal>
    </div>
  )
}

export function ContentDemo() {
  return (
    <div className={styles.stack}>
      <ShowcaseLabel>Breadcrumbs (z JSON-LD)</ShowcaseLabel>
      <Breadcrumbs
        siteUrl="http://localhost:3000"
        items={[
          { label: 'Strona główna', href: '/' },
          { label: 'Dev', href: '/dev' },
          { label: 'Komponenty UI', href: '/dev/ui' },
        ]}
      />
      <ShowcaseLabel>Tag</ShowcaseLabel>
      <div className={styles.row}>
        <Tag>Długi</Tag>
        <Tag href="/dev/ui#tresci">Link</Tag>
        <Tag href="/dev/ui#tresci" current>
          Bieżący
        </Tag>
      </div>
      <ShowcaseLabel>CheckList</ShowcaseLabel>
      <CheckList items={['Przygotowanie pism procesowych', 'Reprezentacja na rozprawach']} />
      <CheckList compact icon="document" items={['Umowa kredytu', 'Harmonogram spłat']} />
      <ShowcaseLabel>Steps</ShowcaseLabel>
      <Steps items={stepItems} />
      <ShowcaseLabel>Accordion</ShowcaseLabel>
      <Accordion title="Spotkanie" items={faqItems} />
      <ShowcaseLabel>FramedPhoto i Placeholder</ShowcaseLabel>
      <div className={styles.grid}>
        <FramedPhoto placeholderTitle="Portret" placeholder="Miejsce na zdjęcie (4:5, WebP, alt opisowy)" />
        <FramedPhoto side="left" placeholderTitle="Zdjęcie" placeholder="Ramka po lewej" />
        <Placeholder ratio="photo">Mapa Google (osadzona, lazy-load)</Placeholder>
      </div>
      <ShowcaseLabel>Skeleton i Spinner</ShowcaseLabel>
      <div className={styles.row}>
        <div className={styles.skeletonCard}>
          <Skeleton variant="circle" />
          <Skeleton height="22px" width="70%" />
          <Skeleton variant="text" />
          <Skeleton variant="text" width="85%" />
        </div>
        <Spinner />
        <Spinner size="lg" label="Ładowanie" />
      </div>
    </div>
  )
}
