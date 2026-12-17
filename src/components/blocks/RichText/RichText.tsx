import { LinkJSXConverter, RichText as LexicalRichText } from '@payloadcms/richtext-lexical/react'

import { cx } from '@/lib/utils/cx'

import { internalDocToHref } from './internalDocToHref'
import { withTypography } from './typographyConverters'

import type { SerializedEditorState } from '@payloadcms/richtext-lexical/lexical'
import type { JSXConvertersFunction } from '@payloadcms/richtext-lexical/react'

export type RichTextValue = {
  root: {
    type: string
    children: { type: unknown; version: number; [key: string]: unknown }[]
    direction: ('ltr' | 'rtl') | null
    format: 'left' | 'start' | 'center' | 'right' | 'end' | 'justify' | ''
    indent: number
    version: number
  }
  [key: string]: unknown
}

export type RichTextProps = {
  data: RichTextValue | null | undefined
  className?: string
  prose?: boolean
}

const converters: JSXConvertersFunction = ({ defaultConverters }) =>
  withTypography({
    ...defaultConverters,
    ...LinkJSXConverter({ internalDocToHref }),
  })

export function hasRichTextContent(data: RichTextValue | null | undefined): data is RichTextValue {
  return Boolean(data?.root?.children?.length)
}

export function RichText({ data, className, prose = false }: RichTextProps) {
  if (!hasRichTextContent(data)) return null
  return (
    <LexicalRichText
      data={data as unknown as SerializedEditorState}
      converters={converters}
      className={cx(prose && 'prose', className)}
      disableIndent
      disableTextAlign
    />
  )
}
