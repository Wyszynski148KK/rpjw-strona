import { fixOrphans } from '@/lib/typography/fixOrphans'

import type { JSXConverters } from '@payloadcms/richtext-lexical/react'

const codeFormat = 16

export function withTypography(converters: JSXConverters): JSXConverters {
  const baseText = converters.text
  if (typeof baseText !== 'function') return converters
  return {
    ...converters,
    text: (args) => {
      const { node } = args
      if (node.format & codeFormat) return baseText(args)
      return baseText({ ...args, node: { ...node, text: fixOrphans(node.text) } })
    },
  }
}
