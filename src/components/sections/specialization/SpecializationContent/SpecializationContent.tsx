import { buildFaqJsonLd } from '@/components/blocks/FaqBlock'
import { JsonLd } from '@/components/seo/JsonLd'
import { Accordion } from '@/components/ui/Accordion'
import { CheckList } from '@/components/ui/CheckList'
import { Reveal } from '@/components/ui/Reveal'
import { fixOrphans } from '@/lib/typography/fixOrphans'

import { CaseSteps } from './CaseSteps'
import styles from './SpecializationContent.module.css'

import type { Specialization } from '@/types/payload-types'

export type SpecializationContentProps = {
  specialization: Pick<Specialization, 'intro' | 'help' | 'steps' | 'documents' | 'faq'>
}

function toParagraphs(text: string) {
  return text
    .split(/\n+/)
    .map((paragraph) => paragraph.trim())
    .filter(Boolean)
    .map((paragraph) => <p key={paragraph}>{fixOrphans(paragraph)}</p>)
}

export function SpecializationContent({ specialization }: SpecializationContentProps) {
  const help = (specialization.help ?? []).map((item) => fixOrphans(item.text))
  const steps = specialization.steps ?? []
  const documents = (specialization.documents ?? []).map((item) => fixOrphans(item.text))
  const faq = (specialization.faq ?? []).filter((item) => item.question && item.answer)
  const faqJsonLd = buildFaqJsonLd(
    faq.map((item) => ({ question: item.question, answer: item.answer ?? '' })),
  )

  return (
    <>
      {specialization.intro && <p className={styles.intro}>{fixOrphans(specialization.intro)}</p>}
      {help.length > 0 && (
        <Reveal as="section" className={styles.part}>
          <h2 className={`h3 ${styles.title}`}>W czym pomagam</h2>
          <CheckList items={help} />
        </Reveal>
      )}
      {steps.length > 0 && (
        <Reveal as="section" className={styles.part}>
          <h2 className={`h3 ${styles.title}`}>Jak wygląda sprawa</h2>
          <CaseSteps steps={steps} />
        </Reveal>
      )}
      {documents.length > 0 && (
        <Reveal as="section" className={styles.part}>
          <h2 className={`h3 ${styles.title}`}>Jakie dokumenty przygotować</h2>
          <div className={styles.documents}>
            <CheckList items={documents} icon="document" />
            <p className={styles.documentsNote}>
              {fixOrphans(
                'Nie masz wszystkiego? To nie przeszkoda – podczas konsultacji ustalimy, czego brakuje i jak to uzyskać.',
              )}
            </p>
          </div>
        </Reveal>
      )}
      {faq.length > 0 && (
        <Reveal as="section" className={styles.part}>
          <h2 className={`h3 ${styles.faqTitle}`}>Najczęstsze pytania</h2>
          <Accordion
            items={faq.map((item) => ({
              question: fixOrphans(item.question),
              answer: toParagraphs(item.answer ?? ''),
            }))}
          />
          {faqJsonLd && <JsonLd data={faqJsonLd} />}
        </Reveal>
      )}
    </>
  )
}
