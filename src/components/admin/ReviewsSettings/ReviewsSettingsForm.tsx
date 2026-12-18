'use client'

import { toast, useConfig } from '@payloadcms/ui'
import { useId, useState } from 'react'

import { AdminSwitch } from '@/components/admin/AdminSwitch'
import { reviewLimitOptions } from '@/config/reviews'

import styles from './ReviewsSettings.module.css'
import { saveReviewsSettings, validateSettings } from './reviewsSettingsValues'
import { SettingsTextField } from './SettingsTextField'

import type { ReviewsSettingsValues } from './reviewsSettingsValues'
import type { FormEvent } from 'react'

export type ReviewsSettingsFormProps = {
  initialValues: ReviewsSettingsValues
}

const places = [
  { name: 'showOnHome', label: 'Strona główna' },
  { name: 'showOnAbout', label: 'O mnie' },
  { name: 'showOnContact', label: 'Kontakt' },
] as const

export function ReviewsSettingsForm({ initialValues }: ReviewsSettingsFormProps) {
  const { config } = useConfig()
  const id = useId()
  const [values, setValues] = useState(initialValues)
  const [saving, setSaving] = useState(false)

  const change = (patch: Partial<ReviewsSettingsValues>) =>
    setValues((current) => ({ ...current, ...patch }))

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault()
    const error = validateSettings(values)
    if (error) {
      toast.error(error)
      return
    }
    setSaving(true)
    try {
      await saveReviewsSettings(`${config.serverURL}${config.routes.api}`, values)
      toast.success('Zapisano ustawienia sekcji.')
    } catch {
      toast.error('Nie udało się zapisać ustawień. Odśwież stronę i spróbuj ponownie.')
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className={styles.wrapper}>
      <form className={styles.panel} onSubmit={handleSubmit} noValidate>
        <h2 className={styles.title}>Ustawienia sekcji</h2>
        <div className={styles.grid}>
          <fieldset className={styles.places}>
            <legend>Pokazuj sekcję opinii</legend>
            {places.map(({ name, label }) => (
              <div key={name} className={styles.place}>
                <span id={`${id}-${name}`}>{label}</span>
                <AdminSwitch
                  checked={values[name]}
                  aria-labelledby={`${id}-${name}`}
                  onClick={() => change({ [name]: !values[name] })}
                />
              </div>
            ))}
          </fieldset>
          <div className={styles.fields}>
            <label className={styles.field}>
              <span>Liczba opinii na stronie</span>
              <select
                value={values.limit}
                onChange={(event) => change({ limit: event.target.value })}
              >
                {reviewLimitOptions.map((option) => (
                  <option key={option} value={option}>
                    {option}
                  </option>
                ))}
              </select>
            </label>
            <SettingsTextField
              label="Średnia ocena w Google"
              value={values.averageRating}
              inputMode="decimal"
              placeholder="np. 5,0"
              onValue={(averageRating) => change({ averageRating })}
            />
            <SettingsTextField
              label="Liczba opinii w Google"
              value={values.reviewCount}
              inputMode="numeric"
              placeholder="np. 27"
              onValue={(reviewCount) => change({ reviewCount })}
            />
            <SettingsTextField
              wide
              type="url"
              label="Link do wizytówki (Zobacz wszystkie opinie)"
              value={values.googleProfileUrl}
              placeholder="https://g.page/…"
              onValue={(googleProfileUrl) => change({ googleProfileUrl })}
            />
            <SettingsTextField
              wide
              type="url"
              label="Link „Wystaw opinię”"
              value={values.writeReviewUrl}
              placeholder="https://g.page/r/…/review"
              hint="Profil Firmy w Google → Poproś o opinie"
              onValue={(writeReviewUrl) => change({ writeReviewUrl })}
            />
          </div>
        </div>
        <button type="submit" className={styles.submit} disabled={saving}>
          {saving ? 'Zapisywanie…' : 'Zapisz ustawienia'}
        </button>
      </form>
      <p className={styles.info}>
        Nową opinię z Google skopiuj i dodaj tutaj – zajmie to około minuty. Opinie mogą zawierać
        szczegóły spraw: przed dodaniem upewnij się, że nie naruszają tajemnicy zawodowej.
      </p>
    </div>
  )
}
