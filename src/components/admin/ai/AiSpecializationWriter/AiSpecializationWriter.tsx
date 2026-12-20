'use client'

import { toast, useForm } from '@payloadcms/ui'
import { useState } from 'react'

import { useAiAvailability } from '@/components/admin/ai/AiAvailabilityContext'
import { AiButton } from '@/components/admin/ai/AiButton'
import { AiDialog } from '@/components/admin/ai/AiCompareDialog'
import { AiFeedback } from '@/components/admin/ai/AiFeedback'
import { useAiRequest } from '@/hooks/useAiRequest'
import { requestAi } from '@/lib/ai/requestAi'

import styles from './AiSpecializationWriter.module.css'
import { SpecializationProposalForm } from './SpecializationProposalForm'
import { isFilled, readPoints, toSections } from './specializationSections'
import { useApplySections } from './useApplySections'

import type { ProposedSection, SpecializationSection } from './specializationSections'
import type { SpecializationProposal } from '@/lib/ai/schemas'

type SpecializationResult = { proposal: SpecializationProposal; warnings: string[] }

type Proposal = {
  sections: ProposedSection[]
  filled: SpecializationSection[]
  warnings: string[]
}

export function AiSpecializationWriter() {
  const enabled = useAiAvailability()
  const { getData } = useForm()
  const { pending, error, run } = useAiRequest()
  const applySections = useApplySections()
  const [proposal, setProposal] = useState<Proposal | null>(null)

  if (!enabled) return null

  const generate = async () => {
    const data = getData()
    const name = typeof data.name === 'string' ? data.name.trim() : ''
    if (!name) {
      toast.error('Najpierw wpisz nazwę specjalizacji.')
      return
    }
    const result = await run((signal) =>
      requestAi<SpecializationResult>(
        'specialization',
        { name, points: readPoints(data.help) },
        signal,
      ),
    )
    if (!result) return
    const sections = toSections(result.proposal)
    setProposal({
      sections,
      filled: sections.map((section) => section.name).filter((key) => isFilled(data[key])),
      warnings: result.warnings,
    })
  }

  const apply = (sections: ProposedSection[]) => {
    applySections(sections)
    setProposal(null)
    toast.success('Propozycja jest w formularzu. Przeczytaj ją i sprawdź przed publikacją.')
  }

  return (
    <div className={styles.writer}>
      <AiButton variant="accent" disabled={pending} onClick={() => void generate()}>
        {pending ? 'Przygotowuję opis…' : '✦ Napisz opis z AI'}
      </AiButton>
      <p className={styles.hint}>
        Na podstawie nazwy i punktów „W czym pomagam”. Najpierw zobaczysz propozycję.
      </p>
      <AiFeedback error={error} />
      {proposal ? (
        <AiDialog title="Propozycja opisu specjalizacji" onClose={() => setProposal(null)}>
          <SpecializationProposalForm
            {...proposal}
            onApply={apply}
            onReject={() => setProposal(null)}
          />
        </AiDialog>
      ) : null}
    </div>
  )
}
