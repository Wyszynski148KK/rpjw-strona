'use client'

import { useId, useRef, useState } from 'react'

import { useIsClamped } from '@/hooks/useIsClamped'
import { cx } from '@/lib/utils/cx'

import styles from './ReviewCard.module.css'

type ReviewTextProps = {
  text: string
  author: string
}

export function ReviewText({ text, author }: ReviewTextProps) {
  const id = useId()
  const ref = useRef<HTMLParagraphElement>(null)
  const [expanded, setExpanded] = useState(false)
  const isClamped = useIsClamped(ref, !expanded)

  return (
    <>
      <p ref={ref} id={id} className={cx(styles.text, !expanded && styles.clamped)}>
        {text}
      </p>
      {isClamped && (
        <button
          type="button"
          className={styles.more}
          aria-expanded={expanded}
          aria-controls={id}
          onClick={() => setExpanded((current) => !current)}
        >
          {expanded ? 'Zwiń' : 'Czytaj więcej'}
          <span className="srOnly"> – opinia: {author}</span>
        </button>
      )}
    </>
  )
}
