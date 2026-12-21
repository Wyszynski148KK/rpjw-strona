'use client'

import { Link, toast } from '@payloadcms/ui'
import { useRouter } from 'next/navigation'
import { useCallback, useEffect, useRef, useState } from 'react'

import { updateInquiryStatus } from '@/components/admin/InquiryActions'
import { inquiryStatuses, StatusPill } from '@/components/admin/StatusPill'
import { useAdminApi } from '@/hooks/useAdminApi'
import { formatPhone, toMailtoHref, toTelHref } from '@/lib/utils/contact'
import { formatPanelDate } from '@/lib/utils/panelDates'

import styles from './InquiryDetails.module.css'

import type { InquiryStatus } from '@/components/admin/InquiryActions'
import type { Inquiry } from '@/types/payload-types'

export type InquiryDetailsProps = {
  inquiry: Inquiry
  closeHref: string
  recordHref: string
}

export function InquiryDetails({ inquiry, closeHref, recordHref }: InquiryDetailsProps) {
  const { id, name, email, phone, topic, message, createdAt } = inquiry
  const apiUrl = useAdminApi()
  const router = useRouter()
  const [status, setStatus] = useState<InquiryStatus>(inquiry.status)
  const wasMarkedAsRead = useRef(false)

  const changeStatus = useCallback(
    async (next: InquiryStatus) => {
      try {
        const doc = await updateInquiryStatus(apiUrl, id, next)
        setStatus(doc.status)
        router.refresh()
        if (next === 'answered') toast.success('Zapytanie oznaczone jako odpowiedziane.')
      } catch {
        toast.error('Nie udało się zmienić statusu. Odśwież stronę i spróbuj ponownie.')
      }
    },
    [apiUrl, id, router],
  )

  useEffect(() => {
    if (inquiry.status !== 'new' || wasMarkedAsRead.current) return
    wasMarkedAsRead.current = true
    void changeStatus('read')
  }, [inquiry.status, changeStatus])

  return (
    <article className={`pnl ${styles.details}`} aria-label={`Zapytanie: ${name}`}>
      <Link href={closeHref} prefetch={false} className={`txt-a ${styles.back}`}>
        ← Wszystkie zapytania
      </Link>
      <div className={styles.header}>
        <h2>{name}</h2>
        <StatusPill status={inquiryStatuses[status]} />
      </div>
      <p className={styles.meta}>
        {[email, phone ? formatPhone(phone) : null, formatPanelDate(createdAt)]
          .filter(Boolean)
          .join(' · ')}
      </p>
      {topic ? <span className={`pill p-off ${styles.topic}`}>{topic}</span> : null}
      <p className={styles.message}>{message}</p>
      <div className="adm-actions">
        <a
          className="abtn abtn-g"
          href={toMailtoHref(email, `Re: ${topic || 'Zapytanie ze strony rpjw.pl'}`)}
          onClick={() => void changeStatus('answered')}
        >
          Odpowiedz mailem
        </a>
        {phone ? (
          <a className="abtn" href={toTelHref(phone)}>
            Zadzwoń
          </a>
        ) : null}
        <button
          type="button"
          className="abtn"
          disabled={status === 'answered'}
          onClick={() => void changeStatus('answered')}
        >
          Oznacz jako odpowiedziane
        </button>
      </div>
      <Link href={recordHref} prefetch={false} className={`txt-a ${styles.record}`}>
        Zgoda RODO i usuwanie zapytania
      </Link>
    </article>
  )
}
