'use client'

import { useState } from 'react'

import { AiButton } from '@/components/admin/ai/AiButton'
import { AiFeedback, AiVerificationNotice } from '@/components/admin/ai/AiFeedback'

import styles from './AiSpecializationWriter.module.css'

import type { ProposedSection, SpecializationSection } from './specializationSections'

export type SpecializationProposalFormProps = {
  sections: ProposedSection[]
  filled: SpecializationSection[]
  warnings: string[]
  onApply: (sections: ProposedSection[]) => void
  onReject: () => void
}

function SectionPreview({ section }: { section: ProposedSection }) {
  if (!section.rows) return <p className={styles.text}>{section.text}</p>
  return (
    <ul className={styles.list}>
      {section.rows.map((row) => {
        const text = Object.values(row).join(' – ')
        return <li key={text}>{text}</li>
      })}
    </ul>
  )
}

export function SpecializationProposalForm({
  sections,
  filled,
  warnings,
  onApply,
  onReject,
}: SpecializationProposalFormProps) {
  const [chosen, setChosen] = useState(() =>
    sections.map(({ name }) => name).filter((name) => !filled.includes(name)),
  )

  const toggle = (name: SpecializationSection) =>
    setChosen((current) =>
      current.includes(name) ? current.filter((item) => item !== name) : [...current, name],
    )

  return (
    <div className={styles.proposal}>
      {sections.map((section) => (
        <section key={section.name} className={styles.section}>
          <label className={styles.label}>
            <input
              type="checkbox"
              checked={chosen.includes(section.name)}
              onChange={() => toggle(section.name)}
            />
            <span>{section.label}</span>
          </label>
          {filled.includes(section.name) ? (
            <p className={styles.hint}>To pole ma już treść. Zaznacz, jeśli chcesz ją zastąpić.</p>
          ) : null}
          <SectionPreview section={section} />
        </section>
      ))}
      <AiFeedback warnings={warnings} />
      <AiVerificationNotice />
      <div className={styles.actions}>
        <AiButton
          variant="accent"
          disabled={chosen.length === 0}
          onClick={() => onApply(sections.filter(({ name }) => chosen.includes(name)))}
        >
          Zastosuj zaznaczone
        </AiButton>
        <AiButton onClick={onReject}>Odrzuć</AiButton>
      </div>
    </div>
  )
}
