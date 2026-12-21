import { isAdminOrEditor, publishedOrAuthenticated } from '@/payload/access'
import { iconField } from '@/payload/blocks/shared/iconField'
import { aiReviewFields } from '@/payload/fields/aiReview'
import { aiSidebarField } from '@/payload/fields/aiSidebar'
import { aiTextarea } from '@/payload/fields/aiTextarea'
import { needsReviewField } from '@/payload/fields/needsReview'
import { seoTab } from '@/payload/fields/seo'
import { slugField } from '@/payload/fields/slug'
import { createRedirectOnSlugChange } from '@/payload/hooks/createRedirectOnSlugChange'
import { fillSeoDefaults } from '@/payload/hooks/fillSeoDefaults'
import { notifyIndexNow } from '@/payload/hooks/notifyIndexNow'
import { rememberPublishedVersion } from '@/payload/hooks/publishedVersion'
import { requireAiVerification } from '@/payload/hooks/requireAiVerification'
import { revalidatePage } from '@/payload/hooks/revalidatePage'

import { countedArray } from '../shared/countedArray'
import { livePreviewFor, previewUrlFor } from '../shared/livePreview'
import { draftVersions } from '../shared/versions'
import { maxRelatedSpecializations, validateRelated } from './hooks/validateRelated'

import type { CollectionConfig } from 'payload'

const revalidation = revalidatePage('specializations')

const indexNow = notifyIndexNow('specializations')

const pointForms = ['pkt', 'pkt', 'pkt'] as const

export const Specializations: CollectionConfig = {
  slug: 'specializations',
  labels: { singular: 'Specjalizacja', plural: 'Specjalizacje' },
  orderable: true,
  admin: {
    group: 'Treści',
    useAsTitle: 'name',
    defaultColumns: ['name', 'slug', '_status', 'needsReview', 'aiVerified', 'updatedAt'],
    livePreview: livePreviewFor('specializations'),
    components: {
      edit: { beforeDocumentControls: ['/components/admin/EditorControls#EditorControls'] },
      views: {
        list: {
          Component: '/components/admin/specializations/SpecializationsView#SpecializationsView',
        },
      },
    },
    preview: (doc) => previewUrlFor('specializations', doc?.slug),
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
      fillSeoDefaults('specializations'),
    ],
    afterChange: [
      ...revalidation.afterChange,
      createRedirectOnSlugChange('specializations'),
      ...indexNow.afterChange,
    ],
    afterDelete: [...revalidation.afterDelete, ...indexNow.afterDelete],
  },
  fields: [
    aiSidebarField('aiWriter', 'AiSpecializationWriter'),
    {
      type: 'tabs',
      tabs: [
        {
          label: 'Treść',
          fields: [
            {
              name: 'name',
              label: 'Nazwa',
              type: 'text',
              required: true,
              admin: { description: 'Nazwa w menu, na kafelku i jako nagłówek H1 podstrony.' },
            },
            iconField({
              set: 'specializations',
              required: true,
              description: 'Kliknij ikonę widoczną na kafelku i w menu.',
            }),
            aiTextarea({
              name: 'shortDescription',
              label: 'Krótki opis (kafelek)',
              type: 'textarea',
              required: true,
              admin: {
                description: 'Tekst na kafelku na stronie głównej i na liście specjalizacji.',
              },
            }),
            aiTextarea({
              name: 'lead',
              label: 'Lead',
              type: 'textarea',
              required: true,
              admin: {
                description:
                  'Pierwszy akapit pod nagłówkiem podstrony. Z niego powstaje opis dla Google (do 155 znaków).',
              },
            }),
            aiTextarea({
              name: 'intro',
              label: 'Wstęp',
              type: 'textarea',
              admin: { description: 'Dłuższy akapit otwierający treść podstrony.' },
            }),
            {
              type: 'collapsible',
              label: 'Sekcje podstrony',
              admin: { initCollapsed: false },
              fields: [
                countedArray({
                  name: 'help',
                  label: 'W czym pomagam',
                  singular: 'punkt',
                  plural: 'punkty',
                  countForms: pointForms,
                  fields: [
                    {
                      name: 'text',
                      label: 'Punkt',
                      type: 'text',
                      required: true,
                      admin: { placeholder: 'np. Analiza umowy kredytu' },
                    },
                  ],
                }),
                countedArray({
                  name: 'steps',
                  label: 'Jak wygląda sprawa',
                  singular: 'krok',
                  plural: 'kroki',
                  countForms: ['krok', 'kroki', 'kroków'],
                  fields: [
                    {
                      name: 'title',
                      label: 'Nazwa kroku',
                      type: 'text',
                      required: true,
                      admin: { placeholder: 'Nazwa kroku' },
                    },
                    aiTextarea({
                      name: 'description',
                      label: 'Opis kroku',
                      type: 'textarea',
                      admin: { placeholder: 'Krótki opis kroku' },
                    }),
                  ],
                }),
                countedArray({
                  name: 'documents',
                  label: 'Jakie dokumenty przygotować',
                  singular: 'dokument',
                  plural: 'dokumenty',
                  countForms: pointForms,
                  fields: [
                    {
                      name: 'text',
                      label: 'Dokument',
                      type: 'text',
                      required: true,
                      admin: { placeholder: 'np. Umowa kredytu z aneksami' },
                    },
                  ],
                }),
                countedArray({
                  name: 'faq',
                  label: 'FAQ',
                  singular: 'pytanie',
                  plural: 'pytania',
                  countForms: ['pytanie', 'pytania', 'pytań'],
                  fields: [
                    {
                      name: 'question',
                      label: 'Pytanie',
                      type: 'text',
                      required: true,
                      admin: { placeholder: 'Pytanie' },
                    },
                    aiTextarea({
                      name: 'answer',
                      label: 'Odpowiedź',
                      type: 'textarea',
                      admin: { placeholder: 'Odpowiedź' },
                    }),
                  ],
                }),
              ],
            },
            {
              name: 'relatedSpecializations',
              label: 'Powiązane specjalizacje',
              type: 'relationship',
              relationTo: 'specializations',
              hasMany: true,
              maxRows: maxRelatedSpecializations,
              validate: validateRelated,
              filterOptions: ({ id }) => (id ? { id: { not_equals: id } } : true),
              admin: {
                description:
                  'Pokazywane na dole podstrony jako „Zobacz też”. Wybierz do 3 innych specjalizacji.',
                components: {
                  Field: {
                    path: '/components/admin/RelatedSpecializationsField#RelatedSpecializationsField',
                    clientProps: { max: maxRelatedSpecializations },
                  },
                },
              },
            },
          ],
        },
        seoTab(),
      ],
    },
    slugField({ sourceField: 'name', urlPrefix: '/specjalizacje/' }),
    needsReviewField(),
    ...aiReviewFields(),
  ],
}
