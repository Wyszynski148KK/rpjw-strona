import { NotFoundView } from '@/components/sections/system/NotFoundView'
import { jost, manrope } from '@/config/fonts'
import { cx } from '@/lib/utils/cx'

import type { Metadata } from 'next'

import '@/styles/globals.css'

export const metadata: Metadata = {
  title: '404 – Nie znaleziono strony | Kancelaria Jerzy Wyszyński',
}

export default function GlobalNotFound() {
  return (
    <html lang="pl" className={cx(jost.variable, manrope.variable)}>
      <body>
        <main id="tresc">
          <NotFoundView />
        </main>
      </body>
    </html>
  )
}
