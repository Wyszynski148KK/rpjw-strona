'use client'

import { ErrorView } from '@/components/sections/system/ErrorView'
import { jost, manrope } from '@/config/fonts'
import { cx } from '@/lib/utils/cx'

import '@/styles/globals.css'

export default function GlobalError() {
  return (
    <html lang="pl" className={cx(jost.variable, manrope.variable)}>
      <body>
        <main id="tresc">
          <ErrorView />
        </main>
      </body>
    </html>
  )
}
