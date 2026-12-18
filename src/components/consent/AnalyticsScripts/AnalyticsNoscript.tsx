import { cookies } from 'next/headers'

import { consentCookieName } from '@/config/consent'
import { getContainerFrameUrl, isAnalyticsAllowed, parseConsent } from '@/lib/consent'

import styles from './AnalyticsNoscript.module.css'

import type { AnalyticsSource } from '@/lib/consent'

export type AnalyticsNoscriptProps = {
  source: AnalyticsSource
}

export async function AnalyticsNoscript({ source }: AnalyticsNoscriptProps) {
  const consent = parseConsent((await cookies()).get(consentCookieName)?.value)
  if (source.provider !== 'gtm' || !consent || !isAnalyticsAllowed(source, consent)) return null

  return (
    <noscript>
      <iframe
        src={getContainerFrameUrl(source.id)}
        title="Google Tag Manager"
        height="0"
        width="0"
        className={styles.frame}
      />
    </noscript>
  )
}
