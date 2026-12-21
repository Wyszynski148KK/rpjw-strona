'use client'

import { SystemPage } from '@/components/sections/system/SystemPage'
import { Button } from '@/components/ui/Button'
import { getAbsoluteUrl } from '@/lib/seo/paths'

import { useOfficePhone } from './useOfficePhone'

const errorPageTitle = 'Coś poszło nie tak'

export function ErrorView() {
  const phone = useOfficePhone()

  return (
    <>
      <title>{`${errorPageTitle} | Kancelaria Jerzy Wyszyński`}</title>
      <meta name="robots" content="noindex" />
      <SystemPage
        code="500"
        title={errorPageTitle}
        lead="Wystąpił chwilowy problem z serwerem. Spróbuj odświeżyć stronę za kilka minut."
        actions={
          <>
            <Button onClick={() => window.location.reload()}>Odśwież</Button>
            <Button href={getAbsoluteUrl('/')} variant="line">
              Strona główna
            </Button>
          </>
        }
        phone={phone}
      />
    </>
  )
}
