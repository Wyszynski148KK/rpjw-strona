import Link from 'next/link'

import { FramedPhoto } from '@/components/ui/FramedPhoto'
import { lawyerJobTitle } from '@/config/lawyer'
import { aboutPath } from '@/lib/seo/paths'
import { cx } from '@/lib/utils/cx'

import styles from './AuthorBox.module.css'

import type { ImageData } from '@/types/blocks'

export const authorBio =
  'Radca prawny w Katowicach. Pomaga w sporach z bankami, windykatorami i firmami pożyczkowymi oraz w sprawach rodzinnych, spadkowych i firmowych.'

export type AuthorBoxProps = {
  name: string
  registryNumber?: string | null
  photo?: ImageData | null
  className?: string
}

export function AuthorBox({ name, registryNumber, photo, className }: AuthorBoxProps) {
  return (
    <aside className={cx(styles.box, className)} aria-label="O autorze" data-tone="dark">
      <FramedPhoto
        image={photo ?? undefined}
        sizes="130px"
        placeholderTitle="Zdjęcie z sesji – do podmiany"
        placeholder="Autor"
        className={styles.photo}
      />
      <div className={styles.text}>
        <strong className={styles.name}>{name}</strong>
        <span className={styles.role}>
          {lawyerJobTitle}
          {registryNumber && `, nr wpisu ${registryNumber}`}
        </span>
        <span className={styles.bio}>{authorBio}</span>
        <Link href={aboutPath} className={styles.more}>
          Więcej o mnie
        </Link>
      </div>
    </aside>
  )
}
