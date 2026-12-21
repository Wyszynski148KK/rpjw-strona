import Link from 'next/link'

import { SiteLogo } from '@/components/layout/SiteLogo'

import styles from './TopBar.module.css'

export function TopBar() {
  return (
    <div className={styles.bar} id="top" data-tone="dark">
      <Link className={styles.link} href="/">
        <SiteLogo
          width={1000}
          height={166}
          sizes="(min-width: 641px) 290px, 217px"
          loading="eager"
          className={styles.logo}
        />
      </Link>
    </div>
  )
}
