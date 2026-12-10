import { Section } from '@/components/ui/Section'
import { formatPhone, toMailtoHref, toTelHref } from '@/lib/utils/contact'
import { replaceSettingsTokens } from '@/lib/utils/settingsTokens'

import styles from './LegalContent.module.css'

import type { Page } from '@/types/payload-types'
import type { SiteContext } from '@/types/site'

export type LegalContentProps = {
  legal: NonNullable<Page['legal']>
  site: SiteContext
}

export function LegalContent({ legal, site }: LegalContentProps) {
  const sections = legal.sections ?? []
  if (sections.length === 0) return null
  const { contact, tokens } = site

  return (
    <Section>
      <div className={styles.layout}>
        <aside className={styles.aside} aria-label="Spis treści dokumentu">
          <div className={styles.toc}>
            <strong className={styles.tocTitle}>Spis treści</strong>
            <nav className={styles.tocList} aria-label="Spis treści">
              {sections.map((section, index) => (
                <a key={section.id ?? index} href={`#paragraf-${index + 1}`}>
                  {index + 1}. {section.heading}
                </a>
              ))}
            </nav>
          </div>
        </aside>
        <div className={`prose ${styles.body}`}>
          {sections.map((section, index) => (
            <section
              key={section.id ?? index}
              id={`paragraf-${index + 1}`}
              className={styles.section}
            >
              <h2 className={styles.heading}>
                § {index + 1}. {section.heading}
              </h2>
              <ol>
                {(section.points ?? []).map((point, pointIndex) => (
                  <li key={point.id ?? pointIndex}>{replaceSettingsTokens(point.text, tokens)}</li>
                ))}
              </ol>
            </section>
          ))}
          <div role="note" className={styles.note}>
            Pytania dotyczące dokumentu: <a href={toMailtoHref(contact.email)}>{contact.email}</a> ·{' '}
            <a href={toTelHref(contact.phone)}>
              {formatPhone(contact.phone, { withCountryCode: true })}
            </a>
          </div>
        </div>
      </div>
    </Section>
  )
}
