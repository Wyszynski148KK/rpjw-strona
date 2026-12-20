import { isAdminOrEditor, publishedOrAuthenticated } from '@/payload/access'
import { articleRichTextEditor } from '@/payload/blocks/shared/richTextEditor'
import { aiReviewFields } from '@/payload/fields/aiReview'
import { aiSidebarField } from '@/payload/fields/aiSidebar'
import { needsReviewField } from '@/payload/fields/needsReview'
import { reviewNoteField } from '@/payload/fields/reviewNote'
import { seoTab } from '@/payload/fields/seo'
import { slugField } from '@/payload/fields/slug'
import { createRedirectOnSlugChange } from '@/payload/hooks/createRedirectOnSlugChange'
import { fillSeoDefaults } from '@/payload/hooks/fillSeoDefaults'
import { notifyIndexNow } from '@/payload/hooks/notifyIndexNow'
import { populatePublishedAt } from '@/payload/hooks/populatePublishedAt'
import { rememberPublishedVersion } from '@/payload/hooks/publishedVersion'
import { requireAiVerification } from '@/payload/hooks/requireAiVerification'
import { revalidatePage } from '@/payload/hooks/revalidatePage'

import { livePreviewFor, previewUrlFor } from '../shared/livePreview'
import { draftVersions } from '../shared/versions'
import { computeReadingStats } from './hooks/computeReadingStats'
import { resolvePublicationStatus } from './hooks/resolvePublicationStatus'
import { trackContentUpdate } from './hooks/trackContentUpdate'

import type { CollectionConfig } from 'payload'

const revalidation = revalidatePage('posts')

const indexNow = notifyIndexNow('posts')

export const Posts: CollectionConfig = {
  slug: 'posts',
  labels: { singular: 'Wpis', plural: 'Blog – wpisy' },
  admin: {
    group: 'Treści',
    useAsTitle: 'title',
    defaultColumns: [
      'title',
      'category',
      'publicationStatus',
      'aiVerified',
      'publishedAt',
      'updatedAt',
    ],
    listSearchableFields: ['title', 'excerpt'],
    components: {
      edit: { beforeDocumentControls: ['/components/admin/EditorControls#EditorControls'] },
      views: { list: { Component: '/components/admin/posts/PostsView#PostsView' } },
    },
    description:
      'Artykuły na blogu. Wpis możesz opublikować od razu albo zaplanować publikację na konkretny dzień.',
    livePreview: livePreviewFor('posts'),
    preview: (doc) => previewUrlFor('posts', doc?.slug),
  },
  access: {
    read: publishedOrAuthenticated,
    create: isAdminOrEditor,
    update: isAdminOrEditor,
    delete: isAdminOrEditor,
    readVersions: isAdminOrEditor,
  },
  versions: draftVersions,
  defaultSort: '-publishedAt',
  hooks: {
    beforeChange: [
      requireAiVerification,
      rememberPublishedVersion,
      populatePublishedAt,
      trackContentUpdate,
      computeReadingStats,
      fillSeoDefaults('posts'),
    ],
    afterChange: [
      ...revalidation.afterChange,
      createRedirectOnSlugChange('posts'),
      ...indexNow.afterChange,
    ],
    afterDelete: [...revalidation.afterDelete, ...indexNow.afterDelete],
  },
  fields: [
    aiSidebarField('aiAssistant', 'AiBlogAssistant'),
    {
      name: 'title',
      label: 'Tytuł (H1)',
      type: 'text',
      required: true,
    },
    {
      type: 'tabs',
      tabs: [
        {
          label: 'Treść',
          fields: [
            {
              name: 'excerpt',
              label: 'Zajawka',
              type: 'textarea',
              required: true,
              admin: {
                description:
                  '1–2 zdania widoczne na liście wpisów. Z niej powstaje opis dla Google.',
              },
            },
            {
              name: 'featuredImage',
              label: 'Obrazek wyróżniający',
              type: 'upload',
              relationTo: 'media',
              admin: { description: 'Zdjęcie poziome, najlepiej 1600 × 686 px.' },
            },
            {
              name: 'content',
              label: 'Treść',
              type: 'richText',
              editor: articleRichTextEditor,
              admin: {
                description:
                  'Śródtytuły ustawiaj jako H2, a niższe poziomy jako H3–H4. Nagłówek H1 to tytuł wpisu – nie dodawaj go w treści.',
              },
            },
            {
              type: 'collapsible',
              label: 'Zachęta do kontaktu na końcu wpisu',
              admin: {
                initCollapsed: true,
                description:
                  'Ciemny blok pod treścią z przyciskami „Umów spotkanie” i linkiem do pierwszej powiązanej specjalizacji. Bez nagłówka i tekstu pokażą się same przyciski.',
              },
              fields: [
                {
                  name: 'ctaHeading',
                  label: 'Nagłówek',
                  type: 'text',
                  admin: { placeholder: 'np. Chcesz sprawdzić swoją umowę kredytu?' },
                },
                {
                  name: 'ctaText',
                  label: 'Tekst',
                  type: 'textarea',
                },
              ],
            },
          ],
        },
        seoTab(),
      ],
    },
    slugField({ sourceField: 'title', urlPrefix: '/blog/' }),
    {
      name: 'publicationStatus',
      label: 'Status',
      type: 'select',
      virtual: true,
      options: [
        { label: 'Opublikowany', value: 'published' },
        { label: 'Szkic', value: 'draft' },
        { label: 'Zaplanowany', value: 'scheduled' },
      ],
      hooks: { afterRead: [resolvePublicationStatus('posts')] },
      admin: { position: 'sidebar', readOnly: true },
    },
    {
      name: 'publishedAt',
      label: 'Data publikacji',
      type: 'date',
      index: true,
      admin: {
        position: 'sidebar',
        date: { pickerAppearance: 'dayAndTime', displayFormat: 'dd.MM.yyyy, HH:mm' },
        description:
          'Uzupełnia się przy publikacji. Aby zaplanować publikację, użyj przycisku „Zaplanuj publikację”.',
      },
    },
    {
      name: 'contentUpdatedAt',
      label: 'Data aktualizacji treści',
      type: 'date',
      admin: {
        position: 'sidebar',
        readOnly: true,
        date: { pickerAppearance: 'dayOnly', displayFormat: 'dd.MM.yyyy' },
        description:
          'Ustawia się sama, gdy zmienisz tytuł, zajawkę lub treść opublikowanego wpisu. Czytelnik widzi ją jako „Aktualizacja”.',
      },
    },
    {
      name: 'category',
      label: 'Kategoria',
      type: 'relationship',
      relationTo: 'categories',
      required: true,
      admin: { position: 'sidebar' },
    },
    {
      name: 'tags',
      label: 'Tagi',
      type: 'text',
      hasMany: true,
      admin: { position: 'sidebar', description: 'Wpisz tag i naciśnij Enter.' },
    },
    {
      name: 'relatedSpecializations',
      label: 'Powiązane specjalizacje',
      type: 'relationship',
      relationTo: 'specializations',
      hasMany: true,
      required: true,
      minRows: 1,
      admin: {
        position: 'sidebar',
        description:
          'Co najmniej jedna. Wpis pojawi się na podstronie tej specjalizacji, a na końcu wpisu będzie do niej link.',
      },
    },
    {
      name: 'author',
      label: 'Autor',
      type: 'relationship',
      relationTo: 'users',
      defaultValue: ({ user }) => user?.id,
      admin: { position: 'sidebar' },
    },
    {
      type: 'row',
      admin: { position: 'sidebar' },
      fields: [
        {
          name: 'readingTime',
          label: 'Czas czytania (min)',
          type: 'number',
          admin: { readOnly: true, width: '50%' },
        },
        {
          name: 'wordCount',
          label: 'Liczba słów',
          type: 'number',
          admin: { readOnly: true, width: '50%' },
        },
      ],
    },
    needsReviewField(),
    reviewNoteField(),
    ...aiReviewFields(),
  ],
}
