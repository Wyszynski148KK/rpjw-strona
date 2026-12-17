import { RichText, hasRichTextContent } from '@/components/blocks/RichText'
import { fixOrphans } from '@/lib/typography/fixOrphans'

import styles from './InfoBox.module.css'

import type { InfoBoxData } from './types'

export type InfoBoxProps = {
  box: InfoBoxData
  headingLevel: 2 | 3
}

const optionLetter = (index: number) => String.fromCharCode(97 + index)

export function InfoBox({ box, headingLevel }: InfoBoxProps) {
  const options = box?.options ?? []
  if (!box || (!box.heading && !box.text && options.length === 0)) return null
  const Title = `h${headingLevel}` as const

  return (
    <div className={styles.box}>
      <div>{box.heading && <Title className="h3">{fixOrphans(box.heading)}</Title>}</div>
      <div className={styles.body}>
        {box.text && <p className={styles.text}>{fixOrphans(box.text)}</p>}
        {options.length > 0 && (
          <ol className={styles.options}>
            {options.map((option, index) => (
              <li key={option.id ?? index} className={styles.option}>
                <span className={styles.letter} aria-hidden="true">
                  {optionLetter(index)}
                </span>
                <p>{fixOrphans(option.text)}</p>
              </li>
            ))}
          </ol>
        )}
        {box.note && <p className={styles.note}>{fixOrphans(box.note)}</p>}
        {hasRichTextContent(box.example) && (
          <RichText data={box.example} className={styles.example} />
        )}
      </div>
    </div>
  )
}
