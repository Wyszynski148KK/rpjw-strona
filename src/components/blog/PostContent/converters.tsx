import { LinkJSXConverter } from '@payloadcms/richtext-lexical/react'

import { internalDocToHref } from '@/components/blocks/RichText/internalDocToHref'
import { withTypography } from '@/components/blocks/RichText/typographyConverters'
import { headingIdKey } from '@/lib/blog'

import { ContentImage } from './ContentImage'
import { ContentTable } from './ContentTable'

import type { Media } from '@/types/payload-types'
import type { JSXConvertersFunction } from '@payloadcms/richtext-lexical/react'

type HeadingTag = 'h2' | 'h3' | 'h4'

const allowedHeadings = new Set<string>(['h2', 'h3', 'h4'])

function toHeadingTag(tag: string): HeadingTag {
  return (allowedHeadings.has(tag) ? tag : 'h2') as HeadingTag
}

export const postConverters: JSXConvertersFunction = ({ defaultConverters }) =>
  withTypography({
    ...defaultConverters,
    ...LinkJSXConverter({ internalDocToHref }),
    heading: ({ node, nodesToJSX }) => {
      const Heading = toHeadingTag(node.tag)
      const id = (node as { [headingIdKey]?: string })[headingIdKey]
      return <Heading id={id}>{nodesToJSX({ nodes: node.children })}</Heading>
    },
    table: ({ node, nodesToJSX }) => (
      <ContentTable>{nodesToJSX({ nodes: node.children })}</ContentTable>
    ),
    upload: ({ node }) => {
      const upload = node as { value?: number | Media; fields?: { caption?: string | null } }
      return <ContentImage value={upload.value} caption={upload.fields?.caption} />
    },
  })
