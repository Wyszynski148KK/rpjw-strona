'use client'

import { toast } from '@payloadcms/ui'
import { useRouter } from 'next/navigation'
import { useState } from 'react'

import { useAdminApi } from '@/hooks/useAdminApi'
import { getErrorMessage, requestAdminApi } from '@/lib/payload/adminApi'

import styles from './InviteUserForm.module.css'

import type { FormEvent } from 'react'

const failureMessage = 'Nie udało się wysłać zaproszenia. Spróbuj ponownie.'

export function InviteUserForm() {
  const apiUrl = useAdminApi()
  const router = useRouter()
  const [isOpen, setIsOpen] = useState(false)
  const [isBusy, setIsBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const data = new FormData(event.currentTarget)
    setIsBusy(true)
    setError(null)
    try {
      await requestAdminApi(`${apiUrl}/users/invite`, {
        method: 'POST',
        body: { name: data.get('name'), email: data.get('email'), role: data.get('role') },
        fallbackMessage: failureMessage,
      })
      toast.success('Zaproszenie wysłane. Link do ustawienia hasła jest ważny przez 72 godziny.')
      setIsOpen(false)
      router.refresh()
    } catch (failure) {
      setError(getErrorMessage(failure, failureMessage))
    } finally {
      setIsBusy(false)
    }
  }

  return (
    <>
      <button
        type="button"
        className="abtn abtn-p"
        aria-expanded={isOpen}
        aria-controls="invite-user"
        onClick={() => setIsOpen(!isOpen)}
      >
        + Zaproś użytkownika
      </button>
      <form
        id="invite-user"
        className={`pnl ${styles.form}`}
        aria-label="Zaproszenie użytkownika"
        hidden={!isOpen}
        onSubmit={(event) => void submit(event)}
      >
        <div className={`fld ${styles.field}`}>
          <label htmlFor="invite-name">Imię i nazwisko</label>
          <input id="invite-name" className="inp" name="name" required minLength={2} />
        </div>
        <div className={`fld ${styles.field}`}>
          <label htmlFor="invite-email">E-mail</label>
          <input id="invite-email" className="inp" name="email" type="email" required />
        </div>
        <div className={`fld ${styles.field}`}>
          <label htmlFor="invite-role">Rola</label>
          <select id="invite-role" className="inp" name="role" defaultValue="admin">
            <option value="admin">Administrator</option>
            <option value="developer">Deweloper</option>
          </select>
        </div>
        <button type="submit" className={`abtn abtn-g ${styles.submit}`} disabled={isBusy}>
          {isBusy ? 'Wysyłanie…' : 'Wyślij zaproszenie'}
        </button>
        {error ? (
          <p role="alert" className={`emsg ${styles.note}`}>
            {error}
          </p>
        ) : null}
        <p className={`adm-note ${styles.note}`}>
          Zaproszona osoba dostanie e-mail z linkiem do ustawienia hasła. Obie role mają pełny
          dostęp do panelu.
        </p>
      </form>
    </>
  )
}
