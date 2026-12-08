import { Container } from '@/components/ui/Container'
import { Heading } from '@/components/ui/Heading'

import { ActionsDemo, ButtonsRow } from './ActionsDemo'
import { ContentDemo, TilesDemo } from './ContentDemo'
import { FormsDemo } from './FormsDemo'
import { IconsDemo } from './IconsDemo'
import { OverlaysDemo } from './OverlaysDemo'
import { ShowcaseGroup } from './ShowcaseGroup'
import { SectionsDemo, TypographyDemo } from './TypographyDemo'
import styles from './UiShowcase.module.css'

export function UiShowcase() {
  return (
    <main className={styles.page}>
      <Container className={styles.intro}>
        <p className="eyebrow">Tylko środowisko deweloperskie</p>
        <Heading level={1}>Komponenty UI</Heading>
        <p className="lead">Wszystkie komponenty z src/components/ui i ich stany, do porównania z prototypem.</p>
      </Container>
      <ShowcaseGroup id="typografia" title="Typografia">
        <TypographyDemo />
      </ShowcaseGroup>
      <ShowcaseGroup id="przyciski" title="Przyciski i linki">
        <ActionsDemo />
      </ShowcaseGroup>
      <ShowcaseGroup id="przyciski-ciemne" title="Przyciski na ciemnym tle" tone="dark">
        <ButtonsRow onDark />
      </ShowcaseGroup>
      <ShowcaseGroup id="przyciski-granat" title="Przyciski na granatowym tle" tone="navy">
        <ButtonsRow onDark />
      </ShowcaseGroup>
      <ShowcaseGroup id="sekcje" title="Sekcje">
        <SectionsDemo />
      </ShowcaseGroup>
      <ShowcaseGroup id="kafelki" title="Kafelki na ciemnym tle" tone="dark">
        <TilesDemo />
      </ShowcaseGroup>
      <ShowcaseGroup id="tresci" title="Treści">
        <ContentDemo />
      </ShowcaseGroup>
      <ShowcaseGroup id="tresci-ciemne" title="Treści na ciemnym tle" tone="navy">
        <ContentDemo />
      </ShowcaseGroup>
      <ShowcaseGroup id="ikony" title="Ikony">
        <IconsDemo />
      </ShowcaseGroup>
      <ShowcaseGroup id="formularze" title="Formularze">
        <FormsDemo />
      </ShowcaseGroup>
      <ShowcaseGroup id="okna" title="Okna modalne">
        <OverlaysDemo />
      </ShowcaseGroup>
    </main>
  )
}
