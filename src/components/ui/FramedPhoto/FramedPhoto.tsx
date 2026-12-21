import Image from 'next/image'

import { cx } from '@/lib/utils/cx'

import styles from './FramedPhoto.module.css'

import type { ReactNode } from 'react'

export type FramedPhotoImage = {
  src: string
  alt: string
  width: number
  height: number
}

export type FramedPhotoProps = {
  image?: FramedPhotoImage
  side?: 'right' | 'left'
  priority?: boolean
  sizes?: string
  placeholderTitle?: string
  placeholder?: ReactNode
  className?: string
}

export function FramedPhoto({
  image,
  side = 'right',
  priority = false,
  sizes = '(min-width: 1021px) 400px, 340px',
  placeholderTitle,
  placeholder,
  className,
}: FramedPhotoProps) {
  return (
    <div
      className={cx(styles.frame, side === 'left' && styles.left, className)}
      aria-hidden={image ? undefined : true}
    >
      {image ? (
        <Image
          src={image.src}
          alt={image.alt}
          width={image.width}
          height={image.height}
          sizes={sizes}
          preload={priority}
          fetchPriority={priority ? 'high' : undefined}
          className={styles.image}
        />
      ) : (
        <div className={styles.placeholder}>
          <span>
            {placeholderTitle && (
              <strong className={styles.placeholderTitle}>{placeholderTitle}</strong>
            )}
            {placeholder}
          </span>
        </div>
      )}
    </div>
  )
}
