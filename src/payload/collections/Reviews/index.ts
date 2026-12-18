import { isAdminOrEditor } from '@/payload/access'
import { collectionTag, revalidateTags } from '@/payload/hooks/revalidatePage'

import {
  validateAuthor,
  validateOptionalUrl,
  validateRating,
  validateReviewDate,
  validateReviewText,
} from './validators'

import type { Access, CollectionConfig, FieldHook } from 'payload'

const visibleOrAuthenticated: Access = ({ req: { user } }) =>
  user ? true : { visible: { equals: true } }

const emptyToNull: FieldHook = ({ value }) =>
  typeof value === 'string' && value.trim() === '' ? null : value

const toggleCell = { Cell: '/components/admin/ReviewToggleCell#ReviewToggleCell' }

const revalidation = revalidateTags([collectionTag('reviews')])

export const Reviews: CollectionConfig = {
  slug: 'reviews',
  labels: { singular: 'Opinia', plural: 'Opinie Google' },
  admin: {
    group: 'Treści',
    useAsTitle: 'author',
    defaultColumns: ['date', 'author', 'rating', 'text', 'visible'],
    listSearchableFields: ['author', 'text'],
    components: {
      Description: '/components/admin/ReviewsSettings#ReviewsSettings',
    },
  },
  defaultSort: '-date',
  access: {
    read: visibleOrAuthenticated,
    create: isAdminOrEditor,
    update: isAdminOrEditor,
    delete: isAdminOrEditor,
  },
  hooks: {
    afterChange: revalidation.afterChange,
    afterDelete: revalidation.afterDelete,
  },
  fields: [
    {
      name: 'author',
      label: 'Autor',
      type: 'text',
      required: true,
      validate: validateAuthor,
      admin: {
        placeholder: 'Imię i inicjał nazwiska, np. Anna K.',
        description: 'Imię i inicjał nazwiska, np. „Anna K.”.',
      },
    },
    {
      name: 'rating',
      label: 'Ocena',
      type: 'number',
      required: true,
      min: 1,
      max: 5,
      validate: validateRating,
      admin: {
        components: {
          Field: '/components/admin/StarRatingField#StarRatingField',
          Cell: '/components/admin/ReviewRatingCell#ReviewRatingCell',
        },
      },
    },
    {
      name: 'text',
      label: 'Treść',
      type: 'textarea',
      required: true,
      validate: validateReviewText,
      admin: {
        rows: 6,
        placeholder: 'Wklej treść opinii z Google bez zmian',
        description:
          'Wklej treść dokładnie tak, jak w Google – nie zmieniaj jej ani nie poprawiaj.',
      },
    },
    {
      name: 'date',
      label: 'Data opinii',
      type: 'date',
      required: true,
      index: true,
      validate: (value) => validateReviewDate(value),
      admin: { date: { pickerAppearance: 'dayOnly', displayFormat: 'dd.MM.yyyy' } },
    },
    {
      name: 'reviewUrl',
      label: 'Link do opinii w Google (opcjonalnie)',
      type: 'text',
      validate: validateOptionalUrl,
      admin: {
        placeholder: 'https://maps.app.goo.gl/…',
        description: 'W Mapach Google: ⋮ przy opinii → Udostępnij',
      },
    },
    {
      name: 'visible',
      label: 'Widoczna na stronie',
      type: 'checkbox',
      defaultValue: true,
      index: true,
      admin: { components: toggleCell },
    },
    {
      name: 'featured',
      label: 'Wyróżniona – pokazuj zawsze jako pierwszą',
      type: 'checkbox',
      defaultValue: false,
      admin: { components: toggleCell },
    },
    {
      name: 'source',
      label: 'Źródło',
      type: 'select',
      required: true,
      defaultValue: 'manual',
      options: [
        { label: 'Ręcznie', value: 'manual' },
        { label: 'Google', value: 'google' },
      ],
      admin: { hidden: true },
    },
    {
      name: 'externalId',
      label: 'Identyfikator opinii Google',
      type: 'text',
      unique: true,
      hooks: { beforeValidate: [emptyToNull] },
      admin: { hidden: true },
    },
    {
      name: 'seedKey',
      label: 'Klucz opinii startowej',
      type: 'text',
      index: true,
      access: { read: ({ req: { user } }) => Boolean(user) },
      admin: { hidden: true, disableListColumn: true, disableListFilter: true },
    },
  ],
}
