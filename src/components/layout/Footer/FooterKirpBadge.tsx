import Image from 'next/image'

import styles from './Footer.module.css'

import type { KirpBadge } from '@/types/layout'

export const kirpLogoSrc = '/brand/logo-krajowa-izba-radcow-prawnych.png'

export const kirpLogoAlt = 'Krajowa Izba Radców Prawnych'

export type FooterKirpBadgeProps = {
  badge: KirpBadge
}

export function FooterKirpBadge({ badge }: FooterKirpBadgeProps) {
  const logo = (
    <Image
      src={kirpLogoSrc}
      alt={kirpLogoAlt}
      width={162}
      height={180}
      sizes="58px"
      className={styles.kirpLogo}
    />
  )

  if (!badge.href) return <span className={styles.kirpBadge}>{logo}</span>

  return (
    <a className={styles.kirpBadge} href={badge.href} target="_blank" rel="noopener noreferrer">
      {logo}
    </a>
  )
}
