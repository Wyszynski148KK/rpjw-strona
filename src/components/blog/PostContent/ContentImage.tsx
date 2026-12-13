import Image from 'next/image'

import { getImage, isMedia } from '@/lib/payload/media'

import styles from './PostContent.module.css'

import type { Media } from '@/types/payload-types'

export const contentImageSizes = '(min-width: 1200px) 760px, calc(100vw - 54px)'

export type ContentImageProps = {
  value: number | Media | null | undefined
  caption?: string | null
}

export function ContentImage({ value, caption }: ContentImageProps) {
  if (!isMedia(value)) return null
  const image = getImage(value, 'hero')
  if (!image) return null
  return (
    <figure className={styles.figure}>
      <Image
        src={image.src}
        alt={image.alt}
        width={image.width}
        height={image.height}
        sizes={contentImageSizes}
        className={styles.image}
      />
      {caption && <figcaption className={styles.caption}>{caption}</figcaption>}
    </figure>
  )
}
