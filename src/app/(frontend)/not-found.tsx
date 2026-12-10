import { NotFoundView } from '@/components/sections/system/NotFoundView'

import type { Metadata } from 'next'

export const metadata: Metadata = {
  title: { absolute: '404 – Nie znaleziono strony | Kancelaria Jerzy Wyszyński' },
}

export default function NotFound() {
  return <NotFoundView />
}
