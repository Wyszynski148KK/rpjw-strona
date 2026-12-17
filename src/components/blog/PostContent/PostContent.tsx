import { RichText as LexicalRichText } from '@payloadcms/richtext-lexical/react'

import { hasRichTextContent } from '@/components/blocks/RichText'
import { fixOrphans } from '@/lib/typography/fixOrphans'
import { cx } from '@/lib/utils/cx'

import { postConverters } from './converters'
import styles from './PostContent.module.css'

import type { RichTextValue } from '@/components/blocks/RichText'
import type { SerializedEditorState } from '@payloadcms/richtext-lexical/lexical'

export type PostContentProps = {
  content: RichTextValue | null | undefined
  lead?: string | null
  className?: string
}

export function PostContent({ content, lead, className }: PostContentProps) {
  return (
    <div className={cx('prose', styles.content, className)}>
      {lead && <p className={cx('lead', styles.lead)}>{fixOrphans(lead)}</p>}
      {hasRichTextContent(content) && (
        <LexicalRichText
          data={content as unknown as SerializedEditorState}
          converters={postConverters}
          disableContainer
          disableIndent
          disableTextAlign
        />
      )}
    </div>
  )
}
