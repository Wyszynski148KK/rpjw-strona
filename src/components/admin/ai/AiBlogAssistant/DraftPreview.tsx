import { cx } from '@/lib/utils/cx'

import styles from './AiBlogAssistant.module.css'

export type DraftPreviewProps = {
  draft: string
  pending: boolean
}

const headingMarker = /^#{1,6}\s+/

const bulletMarker = /^[-*]\s+/

function toLine(line: string) {
  return {
    isHeading: headingMarker.test(line),
    text: line.replace(headingMarker, '').replace(bulletMarker, '• ').replace(/\*\*/g, ''),
  }
}

export function DraftPreview({ draft, pending }: DraftPreviewProps) {
  return (
    <div
      className={styles.preview}
      role="region"
      aria-label="Podgląd szkicu"
      aria-busy={pending}
      tabIndex={0}
    >
      {draft
        .split('\n')
        .filter((line) => line.trim())
        .map(toLine)
        .map(({ isHeading, text }, index) => (
          <p key={index} className={cx(isHeading && styles.previewHeading)}>
            {text}
          </p>
        ))}
    </div>
  )
}
