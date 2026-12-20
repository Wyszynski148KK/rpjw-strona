'use client'

import { toast } from '@payloadcms/ui'
import { useRouter } from 'next/navigation'
import { useState } from 'react'

import { useAdminApi } from '@/hooks/useAdminApi'
import { getErrorMessage, requestAdminApi } from '@/lib/payload/adminApi'

import styles from './AccountForm.module.css'
import { accountSchema, minPasswordLength, toAccountUpdate } from './accountSchema'

import type { AccountInput } from './accountSchema'
import type { FormEvent } from 'react'

export type AccountFormProps = { id: number | string; name: string; email: string }

type FieldErrors = Partial<Record<keyof AccountInput, string[]>>

const failureMessage = 'Nie udało się zapisać zmian. Spróbuj ponownie.'

export function AccountForm({ id, name, email }: AccountFormProps) {
  const apiUrl = useAdminApi()
  const router = useRouter()
  const [errors, setErrors] = useState<FieldErrors>({})
  const [formError, setFormError] = useState<string | null>(null)
  const [isBusy, setIsBusy] = useState(false)

  const fields = [
    { key: 'name', label: 'Imię i nazwisko', type: 'text', value: name, autoComplete: 'name' },
    { key: 'email', label: 'E-mail', type: 'email', value: email, autoComplete: 'email' },
    {
      key: 'password',
      label: 'Nowe hasło',
      type: 'password',
      value: '',
      autoComplete: 'new-password',
    },
    {
      key: 'confirmPassword',
      label: 'Powtórz hasło',
      type: 'password',
      value: '',
      autoComplete: 'new-password',
    },
  ] as const

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const form = event.currentTarget
    const result = accountSchema.safeParse(Object.fromEntries(new FormData(form)))
    setFormError(null)
    setErrors(result.success ? {} : result.error.flatten().fieldErrors)
    if (!result.success) return
    setIsBusy(true)
    try {
      await requestAdminApi(`${apiUrl}/users/${id}`, {
        method: 'PATCH',
        body: toAccountUpdate(result.data),
        fallbackMessage: failureMessage,
      })
      for (const input of form.querySelectorAll<HTMLInputElement>('input[type="password"]')) {
        input.value = ''
      }
      toast.success('Zmiany zapisane.')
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
      aria-label="Moje konto"
      noValidate
      onSubmit={(event) => void submit(event)}
    >
      {fields.map(({ key, label, type, value, autoComplete }) => {
        const error = errors[key]?.[0]
        return (
          <div key={key} className="fld">
            <label htmlFor={`account-${key}`}>{label}</label>
            <input
              id={`account-${key}`}
              className="inp"
              name={key}
              type={type}
              defaultValue={value}
              autoComplete={autoComplete}
              aria-invalid={Boolean(error)}
              aria-describedby={error ? `account-${key}-error` : undefined}
            />
            {error ? (
              <p id={`account-${key}-error`} className="emsg">
                {error}
              </p>
            ) : null}
          </div>
        )
      })}
      <p className="adm-note">
        Zostaw hasło puste, jeśli go nie zmieniasz. Nowe hasło musi mieć co najmniej{' '}
        {minPasswordLength} znaków.
      </p>
      {formError ? (
        <p role="alert" className="emsg">
          {formError}
        </p>
      ) : null}
      <button type="submit" className={`abtn abtn-p ${styles.submit}`} disabled={isBusy}>
        Zapisz zmiany
      </button>
    </form>
  )
}
