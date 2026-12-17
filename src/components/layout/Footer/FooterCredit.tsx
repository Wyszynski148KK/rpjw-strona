import Image from 'next/image'

import styles from './Footer.module.css'

export const creditHref = 'https://mkozdev.com'

export const creditAlt = 'made by MKOZDev'

export function FooterCredit() {
  return (
    <a className={styles.credit} href={creditHref} target="_blank" rel="noopener">
      <Image
        src="/brand/made-by-mkozdev.webp"
        alt={creditAlt}
        width={224}
        height={30}
        sizes="157px"
        className={styles.creditImage}
      />
    </a>
  )
}
