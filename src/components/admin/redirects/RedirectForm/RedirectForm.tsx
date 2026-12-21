'use client'

import { toast } from '@payloadcms/ui'
import { useRouter } from 'next/navigation'
import { useState } from 'react'

import { useAdminApi } from '@/hooks/useAdminApi'
import { getErrorMessage, requestAdminApi } from '@/lib/payload/adminApi'

import styles from './RedirectForm.module.css'
import { stripSiteUrl, validateRedirect } from './validateRedirect'

import type { RedirectErrors } from './validateRedirect'
import type { FormEvent } from 'react'

const failureMessage = 'Nie udało się dodać przekierowania. Sprawdź adresy i spróbuj ponownie.'

const fields = [
  { name: 'from', label: 'Stary adres', placeholder: '/stara-strona' },
  { name: 'to', label: 'Nowy adres', placeholder: '/nowa-strona' },
] as const

export function RedirectForm() {
  const apiUrl = useAdminApi()
  const router = useRouter()
  const [errors, setErrors] = useState<RedirectErrors>({})
  const [formError, setFormError] = useState<string | null>(null)
  const [isBusy, setIsBusy] = useState(false)

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const form = event.currentTarget
    const data = new FormData(form)
    const input = {
      from: stripSiteUrl(String(data.get('from') ?? '')),
      to: stripSiteUrl(String(data.get('to') ?? '')),
    }
    const found = validateRedirect(input)
    setErrors(found)
    setFormError(null)
    if (Object.keys(found).length > 0) return
    setIsBusy(true)
    try {
      await requestAdminApi(`${apiUrl}/redirects`, {
        method: 'POST',
        body: { from: input.from, to: { type: 'custom', url: input.to }, type: '301' },
        fallbackMessage: failureMessage,
      })
      form.reset()
      toast.success('Przekierowanie dodane.')
      router.refresh()
    } catch (failure) {
      setFormError(getErrorMessage(failure, failureMessage))
    } finally {
      setIsBusy(false)
    }
  }

  return (
    <form
      className={`pnl ${styles.form}`}
      aria-label="Nowe przekierowanie"
      noValidate
      onSubmit={(event) => void submit(event)}
    >
      {fields.map(({ name, label, placeholder }) => (
        <div key={name} className={`fld ${styles.field}`}>
          <label htmlFor={`redirect-${name}`}>{label}</label>
          <input
            id={`redirect-${name}`}
            className="inp"
            name={name}
            placeholder={placeholder}
            aria-invalid={Boolean(errors[name])}
            aria-describedby={errors[name] ? `redirect-${name}-error` : undefined}
          />
          {errors[name] ? (
            <p id={`redirect-${name}-error`} className="emsg">
              {errors[name]}
            </p>
          ) : null}
        </div>
      ))}
      <button type="submit" className={`abtn abtn-p ${styles.submit}`} disabled={isBusy}>
        Dodaj przekierowanie
      </button>
      {formError ? (
        <p role="alert" className={`emsg ${styles.error}`}>
          {formError}
        </p>
      ) : null}
    </form>
  )
}
