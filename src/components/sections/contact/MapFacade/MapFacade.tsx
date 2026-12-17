'use client'

import { useEffect, useRef, useState } from 'react'

import { Button } from '@/components/ui/Button'
import { useConsent } from '@/hooks/useConsent'
import { cx } from '@/lib/utils/cx'

import styles from './MapFacade.module.css'
import { getDirectionsUrl, getMapEmbedUrl } from './mapUrls'

import type { MapSource } from './mapUrls'

export type MapFacadeProps = MapSource & {
  tone?: 'dark' | 'light'
}

export const mapTitle = 'Mapa dojazdu do kancelarii'

export const mapProviderNote =
  'Mapę dostarcza Google. Po jej wyświetleniu Google otrzyma m.in. Twój adres IP.'

export function MapFacade({ embedUrl, location, address, tone = 'dark' }: MapFacadeProps) {
  const hasExternalMediaConsent = useConsent('externalMedia')
  const [isRequested, setIsRequested] = useState(false)
  const frameRef = useRef<HTMLIFrameElement>(null)
  const isVisible = hasExternalMediaConsent || isRequested

  useEffect(() => {
    if (isRequested) frameRef.current?.focus()
  }, [isRequested])

  return (
    <div className={cx(styles.wrapper, tone === 'light' && styles.light)}>
      <div className={styles.map}>
        {isVisible ? (
          <iframe
            ref={frameRef}
            className={styles.frame}
            src={getMapEmbedUrl({ embedUrl, location, address })}
            title={mapTitle}
            loading="lazy"
            referrerPolicy="strict-origin-when-cross-origin"
            allowFullScreen
          />
        ) : (
          <div className={styles.placeholder}>
            <span className={styles.address}>{address}</span>
            <Button variant="line" size="sm" icon="map-pin" onClick={() => setIsRequested(true)}>
              Pokaż mapę
            </Button>
            <small className={styles.note}>{mapProviderNote}</small>
          </div>
        )}
      </div>
      <Button
        href={getDirectionsUrl(location, address)}
        variant="gold"
        size="sm"
        icon="map-pin"
        className={styles.directions}
        target="_blank"
        rel="noopener noreferrer"
      >
        Wyznacz trasę
      </Button>
    </div>
  )
}
