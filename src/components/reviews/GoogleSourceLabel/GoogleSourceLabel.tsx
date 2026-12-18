import { fixOrphans } from '@/lib/typography/fixOrphans'

import styles from './GoogleSourceLabel.module.css'

export type GoogleSourceLabelProps = {
  profileUrl: string | null
}

const profileLabel = fixOrphans('Profilu Firmy w Google')

export function GoogleSourceLabel({ profileUrl }: GoogleSourceLabelProps) {
  return (
    <p className={styles.label}>
      {fixOrphans('Opinie pochodzą z ')}
      {profileUrl ? (
        <a href={profileUrl} target="_blank" rel="noopener">
          {profileLabel}
        </a>
      ) : (
        profileLabel
      )}
    </p>
  )
}
