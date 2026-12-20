'use client'

import { useRouter } from 'next/navigation'

import { useAdminSection } from '@/hooks/useAdminSection'

import { getBackTarget } from './getBackTarget'

export type BackButtonProps = { className: string }

export function BackButton({ className }: BackButtonProps) {
  const router = useRouter()
  const { adminRoute, section } = useAdminSection()

  if (section === '') return null

  const goBack = () => {
    if (window.history.length > 1) router.back()
    else router.push(`${adminRoute}${getBackTarget(section)}`)
  }

  return (
    <button type="button" className={className} onClick={goBack}>
      ← Wstecz
    </button>
  )
}
