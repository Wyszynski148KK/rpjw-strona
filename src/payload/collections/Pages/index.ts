import { settingsTokensHelp } from '@/lib/utils/settingsTokens'
import { isAdminOrEditor, publishedOrAuthenticated } from '@/payload/access'
import { pageBlocks } from '@/payload/blocks'
import { simpleRichTextEditor } from '@/payload/blocks/shared/richTextEditor'
import { aiReviewFields } from '@/payload/fields/aiReview'
import { needsReviewField } from '@/payload/fields/needsReview'
import { seoTab } from '@/payload/fields/seo'
import { slugField } from '@/payload/fields/slug'
import { createRedirectOnSlugChange } from '@/payload/hooks/createRedirectOnSlugChange'
import { fillSeoDefaults } from '@/payload/hooks/fillSeoDefaults'
import { notifyIndexNow } from '@/payload/hooks/notifyIndexNow'
import { populatePublishedAt } from '@/payload/hooks/populatePublishedAt'
import { rememberPublishedVersion } from '@/payload/hooks/publishedVersion'
import { requireAiVerification } from '@/payload/hooks/requireAiVerification'
import { revalidatePage } from '@/payload/hooks/revalidatePage'

import { pageHeaderExtrasFields } from './pageHeaderExtras'
import { livePreviewFor, previewUrlFor } from '../shared/livePreview'
import { draftVersions } from '../shared/versions'

import type { CollectionConfig } from 'payload'

const isType =
  (...types: string[]) =>
  (data: { type?: string }) =>
    types.includes(data?.type ?? 'standard')

const revalidation = revalidatePage('pages')

const indexNow = notifyIndexNow('pages')

export const Pages: CollectionConfig = {
  slug: 'pages',
  labels: { singular: 'Strona', plural: 'Strony' },
  admin: {
    group: 'Treści',
    useAsTitle: 'title',
    defaultColumns: ['title', 'slug', 'type', '_status', 'aiVerified', 'updatedAt'],
    description: 'Strona główna, Oferta, O mnie, Kontakt, dokumenty prawne i strony systemowe.',
    livePreview: livePreviewFor('pages'),
    components: {
      edit: { beforeDocumentControls: ['/components/admin/EditorControls#EditorControls'] },
      views: { list: { Component: '/components/admin/pages/PagesView#PagesView' } },
    },
    preview: (doc) => previewUrlFor('pages', doc?.slug),
  },
  access: {
    read: publishedOrAuthenticated,
    create: isAdminOrEditor,
    update: isAdminOrEditor,
    delete: isAdminOrEditor,
    readVersions: isAdminOrEditor,
  },
  versions: draftVersions,
  hooks: {
    beforeChange: [
      requireAiVerification,
      rememberPublishedVersion,
      populatePublishedAt,
      fillSeoDefaults('pages'),
    ],
    afterChange: [
      ...revalidation.afterChange,
      createRedirectOnSlugChange('pages'),
      ...indexNow.afterChange,
    ],
    afterDelete: [...revalidation.afterDelete, ...indexNow.afterDelete],
  },
  fields: [
    {
      name: 'title',
      label: 'Tytuł strony',
      type: 'text',
      required: true,
      admin: {
        description: 'Nazwa strony w panelu i w okruszkach. Na podstronach jest też nagłówkiem H1.',
      },
    },
    {
      type: 'tabs',
      tabs: [
        {
          label: 'Treść',
          fields: [
            {
              name: 'pageHeader',
              label: 'Nagłówek strony',
              type: 'group',
              admin: {
                condition: isType('standard', 'legal', 'system'),
                description:
                  'Górna część podstrony: okruszki, nadtytuł, H1 (tytuł strony) i tekst wprowadzający.',
              },
              fields: [
                {
                  name: 'heading',
                  label: 'Nagłówek H1 (opcjonalnie)',
                  type: 'text',
                  admin: { description: 'Zostaw puste, aby nagłówkiem był tytuł strony.' },
                },
                {
                  name: 'eyebrow',
                  label: 'Nadtytuł',
                  type: 'text',
                },
                {
                  name: 'lead',
                  label: 'Tekst wprowadzający',
                  type: 'richText',
                  editor: simpleRichTextEditor,
                },
                {
                  name: 'image',
                  label: 'Zdjęcie obok nagłówka (opcjonalnie)',
                  type: 'upload',
                  relationTo: 'media',
                },
                ...pageHeaderExtrasFields,
              ],
            },
            {
              name: 'layout',
              label: 'Sekcje strony',
              labels: { singular: 'blok', plural: 'bloki' },
              type: 'blocks',
              blocks: pageBlocks,
              admin: {
                condition: isType('standard', 'system'),
                description:
                  'Dodawaj bloki przyciskiem „Dodaj blok”, zmieniaj kolejność przeciągając je lub strzałkami w menu bloku.',
              },
            },
            {
              type: 'collapsible',
              label: 'Sekcje stałe',
              admin: {
                condition: isType('standard'),
                description:
                  'Sekcje, których treść pochodzi z innych miejsc panelu (Opinie Google, Ustawienia globalne).',
              },
              fields: [
                {
                  name: 'showReviews',
                  label: 'Pokaż sekcję „Opinie Google”',
                  type: 'checkbox',
                  defaultValue: false,
                  admin: { hidden: true },
                },
                {
                  name: 'reviewsAfterBlock',
                  label: 'Miejsce sekcji „Opinie Google” – po bloku nr',
                  type: 'number',
                  min: 0,
                  admin: {
                    description:
                      'Np. 5 = po piątym bloku. 0 = na samej górze. Sekcję włączasz i wyłączasz w: Treści → Opinie Google (strona główna, O mnie, Kontakt).',
                  },
                },
                {
                  name: 'showContactSection',
                  label: 'Pokaż sekcję „Kontakt” z formularzem na końcu strony',
                  type: 'checkbox',
                  defaultValue: false,
                },
              ],
            },
            {
              name: 'legal',
              label: 'Dokument prawny',
              type: 'group',
              admin: { condition: isType('legal') },
              fields: [
                {
                  name: 'lastUpdated',
                  label: 'Data aktualizacji',
                  type: 'date',
                  admin: { date: { pickerAppearance: 'dayOnly', displayFormat: 'dd.MM.yyyy' } },
                },
                {
                  name: 'sections',
                  label: 'Paragrafy',
                  labels: { singular: 'paragraf', plural: 'paragrafy' },
                  type: 'array',
                  admin: {
                    description: `Każdy paragraf to nagłówek i lista punktów. Numeracja (§) dodaje się sama. ${settingsTokensHelp}`,
                    components: {
                      RowLabel: '/components/admin/ArrayRowControls#ArrayRowControls',
                    },
                  },
                  fields: [
                    { name: 'heading', label: 'Nagłówek', type: 'text', required: true },
                    {
                      name: 'points',
                      label: 'Punkty',
                      labels: { singular: 'punkt', plural: 'punkty' },
                      type: 'array',
                      fields: [
                        { name: 'text', label: 'Treść punktu', type: 'textarea', required: true },
                      ],
                    },
                  ],
                },
              ],
            },
          ],
        },
        seoTab(),
      ],
    },
    slugField({ sourceField: 'title', urlPrefix: '/' }),
    {
      name: 'type',
      label: 'Typ strony',
      type: 'select',
      required: true,
      defaultValue: 'standard',
      options: [
        { label: 'Zwykła strona', value: 'standard' },
        { label: 'Dokument prawny', value: 'legal' },
        { label: 'Strona systemowa', value: 'system' },
      ],
      admin: {
        position: 'sidebar',
        description:
          'Dokument prawny ma paragrafy i spis treści. Strona systemowa to np. „Dziękuję za wiadomość”.',
      },
    },
    {
      name: 'publishedAt',
      label: 'Data publikacji',
      type: 'date',
      admin: {
        position: 'sidebar',
        date: { pickerAppearance: 'dayAndTime', displayFormat: 'dd.MM.yyyy, HH:mm' },
      },
    },
    needsReviewField(),
    ...aiReviewFields(),
  ],
}
