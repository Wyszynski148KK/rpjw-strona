import { notFound } from 'next/navigation'
import { connection } from 'next/server'

import { UiShowcase } from '@/components/dev/UiShowcase'
import { isDevToolsEnabled } from '@/config/devTools'

import type { Metadata } from 'next'

export const metadata: Metadata = {
  title: 'Komponenty UI (dev)',
  description: 'Podgląd komponentów interfejsu – tylko środowisko deweloperskie.',
  robots: { index: false, follow: false },
  alternates: { canonical: '/dev/ui' },
}

export default async function DevUiPage() {
  await connection()
  if (!isDevToolsEnabled()) notFound()

  return <UiShowcase />
}
