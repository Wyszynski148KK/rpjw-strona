import Link from 'next/link'

import { Eyebrow } from '@/components/ui/Eyebrow'
import { Heading } from '@/components/ui/Heading'
import { Section, SectionHead } from '@/components/ui/Section'

import styles from './UiShowcase.module.css'

export function TypographyDemo() {
  return (
    <div className={styles.stack}>
      <Eyebrow>Formy współpracy</Eyebrow>
      <p className="h1">
        Nagłówek H1 <em>w złocie</em>
      </p>
      <Heading level={3} size="h2">
        Nagłówek H2
      </Heading>
      <Heading level={3}>Nagłówek H3</Heading>
      <Heading level={4}>Nagłówek H4</Heading>
      <p className="lead">
        Lead – większy tekst wprowadzający pod nagłówkiem strony, w kolorze pomocniczym.
      </p>
      <div className="prose">
        <h3>Prose – nagłówek H3</h3>
        <ul>
          <li>Element listy z markerem w kolorze złota</li>
          <li>
            Drugi element z <Link href="/dev/ui#typografia">linkiem w treści</Link>
          </li>
        </ul>
        <blockquote>Cytat w treści wpisu, krojem nagłówkowym.</blockquote>
      </div>
    </div>
  )
}

export function SectionsDemo() {
  return (
    <>
      {(['white', 'paper', 'ink', 'navy'] as const).map((tone) => (
        <Section key={tone} tone={tone} aria-labelledby={`sekcja-${tone}`}>
          <SectionHead description={`Opis sekcji w wariancie ${tone}.`}>
            <Eyebrow>Wariant {tone}</Eyebrow>
            <Heading level={3} size="h2" id={`sekcja-${tone}`}>
              Sekcja {tone}
            </Heading>
          </SectionHead>
        </Section>
      ))}
    </>
  )
}
