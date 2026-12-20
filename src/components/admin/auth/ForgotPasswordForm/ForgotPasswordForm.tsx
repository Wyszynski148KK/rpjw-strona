'use client'

import { Link } from '@payloadcms/ui'
import { useState } from 'react'

import { useAdminApi } from '@/hooks/useAdminApi'
import { useIsClient } from '@/hooks/useIsClient'
import { getErrorMessage, requestAdminApi } from '@/lib/payload/adminApi'

import styles from '../auth.module.css'

import type { FormEvent } from 'react'

export type ForgotPasswordFormProps = { loginHref: string }

const sendError = 'Nie udało się wysłać linku. Spróbuj ponownie.'

export function ForgotPasswordForm({ loginHref }: ForgotPasswordFormProps) {
  const apiUrl = useAdminApi()
  const isReady = useIsClient()
  const [status, setStatus] = useState<'idle' | 'busy' | 'sent'>('idle')
  const [error, setError] = useState<string | null>(null)

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const data = new FormData(event.currentTarget)
    setStatus('busy')
    setError(null)
    try {
      await requestAdminApi(`${apiUrl}/users/forgot-password`, {
        method: 'POST',
        body: { email: data.get('email') },
        fallbackMessage: sendError,
      })
      setStatus('sent')
    } catch (failure) {
      setError(getErrorMessage(failure, sendError))
      setStatus('idle')
    }
  }

  return (
    <>
      {status === 'sent' ? (
        <p role="status" className={styles.success}>
          Jeśli konto istnieje, wysłaliśmy link do ustawienia nowego hasła.
        </p>
      ) : null}
      {error ? (
        <p role="alert" className={styles.error}>
          {error}
        </p>
      ) : null}
      <p className={styles.lead}>
        Podaj adres e-mail konta. Wyślemy link do ustawienia nowego hasła.
      </p>
      <form className={styles.form} method="post" onSubmit={(event) => void submit(event)}>
        <div className="fld">
          <label htmlFor="forgot-email">E-mail</label>
          <input
            id="forgot-email"
            className="inp"
            name="email"
            type="email"
            inputMode="email"
            autoComplete="username"
            required
          />
        </div>
        <button
          type="submit"
          className={`abtn abtn-g ${styles.submit}`}
          disabled={!isReady || status === 'busy'}
          aria-busy={status === 'busy'}
        >
          Wyślij link
        </button>
      </form>
      <Link href={loginHref} prefetch={false} className={`txt-a ${styles.link}`}>
        ← Wróć do logowania
      </Link>
    </>
  )
}
