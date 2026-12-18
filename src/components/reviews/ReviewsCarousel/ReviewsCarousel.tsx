'use client'

import { Children } from 'react'

import { Icon } from '@/components/ui/Icon'
import { cx } from '@/lib/utils/cx'

import styles from './ReviewsCarousel.module.css'
import { useCarousel } from './useCarousel'

import type { ReactNode } from 'react'

export type ReviewsCarouselProps = {
  labelledBy: string
  head: ReactNode
  children: ReactNode
}

export function ReviewsCarousel({ labelledBy, head, children }: ReviewsCarouselProps) {
  const slides = Children.toArray(children)
  const { trackRef, position, move } = useCarousel(slides.length)
  const current = Math.min(position.index + 1, slides.length)

  return (
    <div
      role="group"
      aria-roledescription="karuzela"
      aria-labelledby={labelledBy}
      data-count={slides.length}
      className={styles.carousel}
    >
      <div className={styles.head}>
        {head}
        <div className={styles.nav}>
          <button
            type="button"
            className={styles.arrow}
            aria-label="Poprzednie opinie"
            disabled={position.atStart}
            onClick={() => move(-1)}
          >
            <Icon name="chevron-left" size={20} />
          </button>
          <button
            type="button"
            className={styles.arrow}
            aria-label="Następne opinie"
            disabled={position.atEnd}
            onClick={() => move(1)}
          >
            <Icon name="chevron-right" size={20} />
          </button>
        </div>
      </div>
      <div
        ref={trackRef}
        className={styles.track}
        role="region"
        aria-label="Lista opinii – przewijaj strzałkami w lewo i w prawo"
        tabIndex={0}
      >
        <ul className={styles.list}>
          {slides.map((slide, index) => (
            <li key={index} className={styles.slide} data-slide>
              {slide}
            </li>
          ))}
        </ul>
      </div>
      <div className={styles.dots} aria-hidden="true">
        {slides.map((_, index) => (
          <i key={index} className={cx(styles.dot, index === position.index && styles.active)} />
        ))}
      </div>
      <p className="srOnly" aria-live="polite">
        Opinia {current} z&nbsp;{slides.length}
      </p>
    </div>
  )
}
