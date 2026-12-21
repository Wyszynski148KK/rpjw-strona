import { isAdmin, isAdminOrEditor, nobody } from '@/payload/access'

import { stampAnsweredAt } from './hooks/stampAnsweredAt'

import type { CollectionConfig, Field, FieldAccess } from 'payload'

const lockedField: FieldAccess = () => false

function readOnlyField(field: Field): Field {
  if (!('name' in field)) return field
  return {
    ...field,
    access: { update: lockedField },
    admin: { ...field.admin, readOnly: true },
  } as Field
}

const dataFields: Field[] = [
  { name: 'name', label: 'Imię i nazwisko', type: 'text', required: true },
  { name: 'email', label: 'E-mail', type: 'email', required: true },
  { name: 'phone', label: 'Telefon', type: 'text' },
  { name: 'topic', label: 'Temat sprawy', type: 'text' },
  { name: 'message', label: 'Treść wiadomości', type: 'textarea', required: true },
  {
    name: 'source',
    label: 'Źródło',
    type: 'select',
    required: true,
    defaultValue: 'contactForm',
    options: [
      { label: 'Formularz kontaktowy', value: 'contactForm' },
      { label: 'Strona główna', value: 'homePage' },
    ],
  },
  { name: 'consentText', label: 'Treść zgody RODO', type: 'textarea', required: true },
  {
    name: 'consentAt',
    label: 'Data zgody',
    type: 'date',
    required: true,
    admin: { date: { pickerAppearance: 'dayAndTime', displayFormat: 'dd.MM.yyyy, HH:mm:ss' } },
  },
]

export const Inquiries: CollectionConfig = {
  slug: 'inquiries',
  labels: { singular: 'Zapytanie', plural: 'Zapytania' },
  admin: {
    group: 'Klienci',
    useAsTitle: 'name',
    defaultColumns: ['name', 'topic', 'source', 'status', 'createdAt'],
    listSearchableFields: ['name', 'email', 'topic'],
    components: {
      views: { list: { Component: '/components/admin/inquiries/InquiriesView#InquiriesView' } },
    },
    description:
      'Wiadomości z formularzy na stronie. Otwarcie zapytania oznacza je jako przeczytane. Treści nie można zmieniać.',
  },
  defaultSort: '-createdAt',
  access: {
    create: nobody,
    read: isAdminOrEditor,
    update: isAdminOrEditor,
    delete: isAdmin,
  },
  hooks: {
    beforeChange: [stampAnsweredAt],
  },
  fields: [
    {
      name: 'actions',
      type: 'ui',
      admin: {
        components: {
          Field: '/components/admin/InquiryActions#InquiryActions',
        },
      },
    },
    ...dataFields.map(readOnlyField),
    {
      name: 'status',
      label: 'Status',
      type: 'select',
      required: true,
      defaultValue: 'new',
      index: true,
      options: [
        { label: 'Nowe', value: 'new' },
        { label: 'Przeczytane', value: 'read' },
        { label: 'Odpowiedziane', value: 'answered' },
      ],
      admin: { position: 'sidebar' },
    },
    {
      name: 'answeredAt',
      label: 'Data odpowiedzi',
      type: 'date',
      admin: {
        position: 'sidebar',
        readOnly: true,
        date: { pickerAppearance: 'dayAndTime', displayFormat: 'dd.MM.yyyy, HH:mm' },
      },
    },
  ],
}
