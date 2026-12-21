'use client'

import { toast } from '@payloadcms/ui'
import { useRouter } from 'next/navigation'
import { useState } from 'react'

import { useAdminApi } from '@/hooks/useAdminApi'
import { getErrorMessage, requestAdminApi } from '@/lib/payload/adminApi'

export type ConfirmDeleteButtonProps = {
  apiPath: string
  itemName: string
  question: string
  successMessage: string
  redirectTo?: string
}

const failureMessage = 'Nie udało się usunąć. Spróbuj ponownie.'

export function ConfirmDeleteButton({
  apiPath,
  itemName,
  question,
  successMessage,
  redirectTo,
}: ConfirmDeleteButtonProps) {
  const apiUrl = useAdminApi()
  const router = useRouter()
  const [isConfirming, setIsConfirming] = useState(false)
  const [isBusy, setIsBusy] = useState(false)

  async function remove() {
    setIsBusy(true)
    try {
      await requestAdminApi(`${apiUrl}${apiPath}`, {
        method: 'DELETE',
        fallbackMessage: failureMessage,
      })
      toast.success(successMessage)
      if (redirectTo) router.push(redirectTo)
      router.refresh()
    } catch (failure) {
      toast.error(getErrorMessage(failure, failureMessage))
      setIsConfirming(false)
    } finally {
      setIsBusy(false)
    }
  }

  if (!isConfirming) {
    return (
      <button
        type="button"
        className="abtn abtn-s"
        aria-label={`Usuń: ${itemName}`}
        onClick={() => setIsConfirming(true)}
      >
        Usuń
      </button>
    )
  }

  return (
    <span className="adm-row-actions">
      <span className="adm-confirm" role="status">
        {question}
      </span>
      <button
        type="button"
        className="abtn abtn-s abtn-del"
        disabled={isBusy}
        onClick={() => void remove()}
      >
        Usuń
      </button>
      <button type="button" className="abtn abtn-s" onClick={() => setIsConfirming(false)}>
        Anuluj
      </button>
    </span>
  )
}
