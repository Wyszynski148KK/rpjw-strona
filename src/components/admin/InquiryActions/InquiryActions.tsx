'use client'

import { toast, useConfig, useDocumentInfo, useForm, useFormFields } from '@payloadcms/ui'
import { useCallback, useEffect, useRef } from 'react'

import { toMailtoHref, toTelHref } from '@/lib/utils/contact'

import styles from './InquiryActions.module.css'
import { updateInquiryStatus } from './updateInquiryStatus'

import type { InquiryStatus } from './updateInquiryStatus'

function asText(value: unknown): string {
  return typeof value === 'string' ? value : ''
}

export function InquiryActions() {
  const { id } = useDocumentInfo()
  const { config } = useConfig()
  const { setModified } = useForm()
  const apiUrl = `${config.serverURL}${config.routes.api}`
  const status = useFormFields(([fields]) => fields.status?.value) as InquiryStatus | undefined
  const email = useFormFields(([fields]) => asText(fields.email?.value))
  const phone = useFormFields(([fields]) => asText(fields.phone?.value))
  const topic = useFormFields(([fields]) => asText(fields.topic?.value))
  const dispatchFields = useFormFields(([, dispatch]) => dispatch)
  const markedAsRead = useRef(false)

  const changeStatus = useCallback(
    async (nextStatus: InquiryStatus, { silent = false } = {}) => {
      if (id === undefined || id === null) return
      try {
        const doc = await updateInquiryStatus(apiUrl, id, nextStatus)
        dispatchFields({ type: 'UPDATE', path: 'status', value: doc.status })
        dispatchFields({ type: 'UPDATE', path: 'answeredAt', value: doc.answeredAt ?? null })
        setModified(false)
        if (!silent) toast.success('Zapytanie oznaczone jako odpowiedziane.')
      } catch {
        toast.error('Nie udało się zmienić statusu. Odśwież stronę i spróbuj ponownie.')
      }
    },
    [apiUrl, dispatchFields, id, setModified],
  )

  useEffect(() => {
    if (status !== 'new' || markedAsRead.current) return
    markedAsRead.current = true
    void changeStatus('read', { silent: true })
  }, [status, changeStatus])

  if (id === undefined || id === null) return null

  return (
    <div className={styles.actions}>
      {email ? (
        <a
          className={styles.primary}
          href={toMailtoHref(email, `Re: ${topic || 'Zapytanie ze strony rpjw.pl'}`)}
          onClick={() => void changeStatus('answered')}
        >
          Odpowiedz mailem
        </a>
      ) : null}
      {phone ? (
        <a className={styles.secondary} href={toTelHref(phone)}>
          Zadzwoń
        </a>
      ) : null}
      {status !== 'answered' ? (
        <button
          type="button"
          className={styles.secondary}
          onClick={() => void changeStatus('answered')}
        >
          Oznacz jako odpowiedziane
        </button>
      ) : null}
    </div>
  )
}
