'use client'

import { toast } from '@payloadcms/ui'
import { useRouter } from 'next/navigation'
import { useState } from 'react'

import { requestBookingConfirmation } from '@/components/admin/BookingActions'
import { useAdminApi } from '@/hooks/useAdminApi'

export type ConfirmBookingButtonProps = { id: number; clientName: string }

export function ConfirmBookingButton({ id, clientName }: ConfirmBookingButtonProps) {
  const apiUrl = useAdminApi()
  const router = useRouter()
  const [isBusy, setIsBusy] = useState(false)

  async function confirm() {
    setIsBusy(true)
    const result = await requestBookingConfirmation(apiUrl, id)
    setIsBusy(false)
    if (!result.ok) {
      toast.error(result.message)
      return
    }
    toast.success('Rezerwacja zatwierdzona. Cal.com wyśle klientowi potwierdzenie.')
    router.refresh()
  }

  return (
    <button
      type="button"
      className="abtn abtn-s abtn-g"
      aria-label={`Zatwierdź spotkanie: ${clientName}`}
      aria-busy={isBusy}
      disabled={isBusy}
      onClick={() => void confirm()}
    >
      {isBusy ? 'Zatwierdzanie…' : 'Zatwierdź'}
    </button>
  )
}
