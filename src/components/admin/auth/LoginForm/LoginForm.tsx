'use client'

import { Link } from '@payloadcms/ui'
import { useState } from 'react'

import { useAdminApi } from '@/hooks/useAdminApi'
import { useIsClient } from '@/hooks/useIsClient'
import { getErrorMessage, requestAdminApi } from '@/lib/payload/adminApi'

import styles from '../auth.module.css'

import type { FormEvent } from 'react'

export type LoginFormProps = {
  redirectTo: string
  forgotHref: string
}

const connectionError = 'Nie udało się połączyć z serwerem. Spróbuj ponownie.'

export function LoginForm({ redirectTo, forgotHref }: LoginFormProps) {
  const apiUrl = useAdminApi()
  const isReady = useIsClient()
  const [isBusy, setIsBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const data = new FormData(event.currentTarget)
    setIsBusy(true)
    setError(null)
    try {
      await requestAdminApi(`${apiUrl}/users/login`, {
        method: 'POST',
        body: { email: data.get('email'), password: data.get('password') },
        fallbackMessage: connectionError,
      })
      window.location.assign(redirectTo)
    } catch (failure) {
      setError(getErrorMessage(failure, connectionError))
      setIsBusy(false)
    }
  }

  return (
    <>
      {error ? (
        <p role="alert" className={styles.error}>
          {error}
        </p>
      ) : null}
      <form className={styles.form} method="post" onSubmit={(event) => void submit(event)}>
        <div className="fld">
          <label htmlFor="login-email">E-mail</label>
          <input
            id="login-email"
            className="inp"
            name="email"
            type="email"
            inputMode="email"
            autoComplete="username"
            required
            aria-invalid={Boolean(error)}
          />
        </div>
        <div className="fld">
          <label htmlFor="login-password">Hasło</label>
          <input
            id="login-password"
            className="inp"
            name="password"
            type="password"
            autoComplete="current-password"
            required
            aria-invalid={Boolean(error)}
          />
        </div>
        <button
          type="submit"
          className={`abtn abtn-g ${styles.submit}`}
          disabled={!isReady || isBusy}
          aria-busy={isBusy}
        >
          {isBusy ? 'Logowanie…' : 'Zaloguj się'}
        </button>
      </form>
      <Link href={forgotHref} prefetch={false} className={`txt-a ${styles.link}`}>
        Nie pamiętam hasła
      </Link>
    </>
  )
}
