import Image from 'next/image'

import styles from './AdminLogo.module.css'

export function AdminLogo() {
  return (
    <Image
      className={styles.logo}
      src="/brand/logo-kancelaria-radcy-prawnego-jasne.png"
      alt="Radca Prawny Jerzy Wyszyński Kancelaria Radcy Prawnego w Katowicach"
      width={300}
      height={50}
      unoptimized
      priority
    />
  )
}
