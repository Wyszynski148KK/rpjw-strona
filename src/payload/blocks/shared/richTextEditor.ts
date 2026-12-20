import {
  BlockquoteFeature,
  BoldFeature,
  FixedToolbarFeature,
  HeadingFeature,
  InlineToolbarFeature,
  ItalicFeature,
  lexicalEditor,
  LinkFeature,
  OrderedListFeature,
  ParagraphFeature,
  UnorderedListFeature,
  UploadFeature,
} from '@payloadcms/richtext-lexical'

import { linkableCollections } from '@/payload/fields/link'

import { AiTextActionsFeature } from './aiTextActionsFeature'

const linkFeature = LinkFeature({
  enabledCollections: [...linkableCollections],
})

export const simpleRichTextEditor = lexicalEditor({
  features: () => [
    ParagraphFeature(),
    BoldFeature(),
    ItalicFeature(),
    UnorderedListFeature(),
    OrderedListFeature(),
    linkFeature,
    AiTextActionsFeature(),
    FixedToolbarFeature(),
    InlineToolbarFeature(),
  ],
})

export const articleRichTextEditor = lexicalEditor({
  features: () => [
    ParagraphFeature(),
    HeadingFeature({ enabledHeadingSizes: ['h2', 'h3', 'h4'] }),
    BoldFeature(),
    ItalicFeature(),
    UnorderedListFeature(),
    OrderedListFeature(),
    BlockquoteFeature(),
    linkFeature,
    UploadFeature({
      collections: {
        media: {
          fields: [
            {
              name: 'caption',
              label: 'Podpis pod zdjęciem',
              type: 'text',
            },
          ],
        },
      },
    }),
    AiTextActionsFeature(),
    FixedToolbarFeature(),
    InlineToolbarFeature(),
  ],
})
