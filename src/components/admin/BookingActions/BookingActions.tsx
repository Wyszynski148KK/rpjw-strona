'use client'

import { toast, useConfig, useDocumentInfo, useForm, useFormFields } from '@payloadcms/ui'
import { useState } from 'react'

import { calcomUnconfirmedBookingsUrl } from '@/config/calcom'

import styles from './BookingActions.module.css'
import { requestBookingConfirmation } from './requestBookingConfirmation'

export function BookingActions() {
  const { id } = useDocumentInfo()
  const { config } = useConfig()
  const { setModified } = useForm()
  const status = useFormFields(([fields]) => fields.status?.value)
  const dispatchFields = useFormFields(([, dispatch]) => dispatch)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<{ message: string; calcomUrl: string } | null>(null)

  if (id === undefined || id === null || status !== 'pending') return null

  async function confirm() {
    if (id === undefined || id === null) return
    setBusy(true)
    setError(null)
    const result = await requestBookingConfirmation(`${config.serverURL}${config.routes.api}`, id)
    setBusy(false)
    if (result.ok) {
      dispatchFields({ type: 'UPDATE', path: 'status', value: result.status })
      setModified(false)
      toast.success('Rezerwacja zatwierdzona. Cal.com wyśle klientowi potwierdzenie.')
      return
    }
    setError({
      message: result.message,
      calcomUrl: result.calcomUrl ?? calcomUnconfirmedBookingsUrl,
    })
    toast.error('Nie udało się zatwierdzić rezerwacji.')
  }

  return (
    <div className={styles.box}>
      <p className={styles.lead}>To spotkanie czeka na Twoje zatwierdzenie.</p>
      <div className={styles.actions}>
        <button
          type="button"
          className={styles.primary}
          onClick={() => void confirm()}
          disabled={busy}
          aria-busy={busy}
        >
          {busy ? 'Zatwierdzanie…' : 'Zatwierdź'}
        </button>
        <a
          className={styles.secondary}
          href={calcomUnconfirmedBookingsUrl}
          target="_blank"
          rel="noopener noreferrer"
        >
          Odrzuć w Cal.com ↗
        </a>
      </div>
      {error && (
        <p className={styles.error} role="alert">
          {error.message}{' '}
          <a href={error.calcomUrl} target="_blank" rel="noopener noreferrer">
            Otwórz rezerwacje w Cal.com ↗
          </a>
        </p>
      )}
    </div>
  )
}
