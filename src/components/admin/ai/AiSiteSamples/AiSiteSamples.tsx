'use client'

import { useForm } from '@payloadcms/ui'
import { useId } from 'react'

import { AdminSwitch } from '@/components/admin/AdminSwitch'
import { exclusionFields, useSiteSamples } from '@/hooks/useSiteSamples'
import { formatNumber } from '@/lib/utils/formatNumber'

import styles from './AiSiteSamples.module.css'

import type { SiteSampleSummary } from '@/lib/ai/samples/summary'
import type { SiteSampleCollection } from '@/lib/ai/samples/types'

const collectionLabels: Record<SiteSampleCollection, string> = {
  pages: 'Strona',
  specializations: 'Specjalizacja',
}

export function AiSiteSamples() {
  const id = useId()
  const { dispatchFields, setModified } = useForm()
  const { samples, isLoading, failed, excluded, isExcluded } = useSiteSamples()

  const toggle = (sample: SiteSampleSummary) => {
    const current = excluded[sample.collection]
    const value = isExcluded(sample)
      ? current.filter((item) => item !== sample.id)
      : [...current, sample.id]
    dispatchFields({ type: 'UPDATE', path: exclusionFields[sample.collection], value })
    setModified(true)
  }

  return (
    <section className={styles.samples} aria-labelledby={`${id}-title`}>
      <h3 id={`${id}-title`} className={styles.title}>
        Teksty ze strony używane jako wzór
      </h3>
      <p className={styles.hint}>
        Wyłącz stronę lub specjalizację, której styl nie powinien być wzorem, i zapisz zmiany.
        Teksty niesprawdzone i z uwagą „do uzupełnienia” są pomijane same.
      </p>
      {isLoading ? <p className={styles.hint}>Wczytuję listę…</p> : null}
      {failed ? <p role="alert">Nie udało się wczytać listy. Odśwież stronę.</p> : null}
      {!isLoading && !failed && samples.length === 0 ? (
        <p className={styles.hint}>Nie ma jeszcze opublikowanych i sprawdzonych tekstów.</p>
      ) : null}
      <ul className={styles.list}>
        {samples.map((sample) => {
          const labelId = `${id}-${sample.collection}-${sample.id}`
          return (
            <li key={labelId} className={styles.item}>
              <span id={labelId}>{sample.title}</span>
              <span className={styles.meta}>
                {collectionLabels[sample.collection]}, {formatNumber(sample.characters)} znaków
              </span>
              <AdminSwitch
                checked={!isExcluded(sample)}
                aria-labelledby={labelId}
                onClick={() => toggle(sample)}
              />
            </li>
          )
        })}
      </ul>
    </section>
  )
}
