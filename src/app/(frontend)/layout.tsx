import { jost, manrope } from '@/config/fonts'
import { cx } from '@/lib/utils/cx'

import type { Metadata } from 'next'
import type { ReactNode } from 'react'

import '@/styles/globals.css'

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000'),
  title: 'Kancelaria Radcy Prawnego Jerzy Wyszyński',
  description: '[DO UZUPEŁNIENIA]',
}

type RootLayoutProps = {
  children: ReactNode
}

export default function RootLayout({ children }: RootLayoutProps) {
  return (
    <html lang="pl" className={cx(jost.variable, manrope.variable)}>
      <body>{children}</body>
    </html>
  )
}
