'use client'

import { useFormFields } from '@payloadcms/ui'

import { useSiteSamples } from '@/hooks/useSiteSamples'
import { formatNumber } from '@/lib/utils/formatNumber'

import styles from './AiSamplesUsage.module.css'
import { countSampleCharacters } from './countSampleCharacters'

export function AiSamplesUsage() {
  const manual = useFormFields(([fields]) => countSampleCharacters(fields))
  const learnsFromSite = useFormFields(([fields]) => fields.learnFromSite?.value !== false)
  const { samples, limit, isExcluded } = useSiteSamples()
  const site = learnsFromSite
    ? samples
        .filter((sample) => !isExcluded(sample))
        .reduce((sum, { characters }) => sum + characters, 0)
    : 0
  const total = manual + site

  if (limit === null) return null

  return (
    <div className={styles.usage} role="status">
      <p className={styles.total}>
        Użyte znaki: <strong>{formatNumber(total)}</strong> / limit {formatNumber(limit)}
      </p>
      <p className={styles.hint}>
        Próbki: {formatNumber(manual)}, teksty ze strony: {formatNumber(site)}.
        {total > limit
          ? ' To więcej niż limit jednego użycia, więc AI dostanie najpierw teksty pasujące do zadania, a resztę tylko do wyczerpania limitu.'
          : ''}
      </p>
    </div>
  )
}
