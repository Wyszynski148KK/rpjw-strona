'use client'

import { ErrorView, errorPageTitle } from '@/components/sections/system/ErrorView'
import { jost, manrope } from '@/config/fonts'
import { cx } from '@/lib/utils/cx'

import '@/styles/globals.css'

export default function GlobalError() {
  return (
    <html lang="pl" className={cx(jost.variable, manrope.variable)}>
      <body>
        <title>{`${errorPageTitle} | Kancelaria Jerzy Wyszyński`}</title>
        <main id="tresc">
          <ErrorView />
        </main>
      </body>
    </html>
  )
}
