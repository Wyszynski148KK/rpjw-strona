import type { Field, GroupField, Validate } from 'payload'

export const linkTypes = ['none', 'internal', 'external', 'email', 'phone'] as const

export type LinkType = (typeof linkTypes)[number]

export const linkableCollections = ['pages', 'specializations', 'posts', 'categories'] as const

type LinkSiblingData = {
  type?: LinkType
  label?: string | null
}

type LinkFieldOptions = {
  name?: string
  label?: string
  required?: boolean
  withAppearance?: boolean
  defaultLabel?: string
  description?: string
}

const isActive = (siblingData: LinkSiblingData | undefined) =>
  Boolean(siblingData?.type && siblingData.type !== 'none')

const requiredWhen =
  (type: LinkType, message: string): Validate<unknown, unknown, LinkSiblingData> =>
  (value, { siblingData }) =>
    siblingData?.type === type && (value === null || value === undefined || value === '')
      ? message
      : true

const requiredLabel: Validate<unknown, unknown, LinkSiblingData> = (value, { siblingData }) =>
  isActive(siblingData) && !value ? 'Wpisz tekst przycisku lub linku.' : true

export function linkFields({
  required = false,
  withAppearance = false,
  defaultLabel,
}: Pick<LinkFieldOptions, 'required' | 'withAppearance' | 'defaultLabel'> = {}): Field[] {
  const typeOptions = [
    { label: 'Strona w serwisie', value: 'internal' },
    { label: 'Adres zewnętrzny lub ścieżka', value: 'external' },
    { label: 'E-mail z Ustawień globalnych', value: 'email' },
    { label: 'Telefon z Ustawień globalnych', value: 'phone' },
  ]
  return [
    {
      type: 'row',
      fields: [
        {
          name: 'type',
          label: 'Rodzaj linku',
          type: 'select',
          defaultValue: required ? 'internal' : 'none',
          required: true,
          options: required ? typeOptions : [{ label: 'Brak', value: 'none' }, ...typeOptions],
          admin: {
            width: '50%',
            description:
              'E-mail i telefon są pobierane z Ustawień globalnych – nie trzeba ich wpisywać.',
          },
        },
        {
          name: 'label',
          label: 'Tekst przycisku lub linku',
          type: 'text',
          defaultValue: defaultLabel,
          validate: requiredLabel,
          admin: {
            width: '50%',
            condition: (_, siblingData) => isActive(siblingData),
          },
        },
      ],
    },
    {
      name: 'reference',
      label: 'Strona docelowa',
      type: 'relationship',
      relationTo: [...linkableCollections],
      validate: requiredWhen('internal', 'Wybierz stronę docelową.'),
      admin: {
        condition: (_, siblingData) => siblingData?.type === 'internal',
        description:
          'Wybierz stronę, specjalizację, wpis lub kategorię. Adres zaktualizuje się sam po zmianie sluga.',
      },
    },
    {
      name: 'url',
      label: 'Adres',
      type: 'text',
      validate: requiredWhen('external', 'Wpisz adres, np. https://… albo /kontakt#formularz.'),
      admin: {
        condition: (_, siblingData) => siblingData?.type === 'external',
        description:
          'Pełny adres, np. https://www.google.com/maps/…, albo ścieżka zaczynająca się od „/”.',
      },
    },
    {
      name: 'newTab',
      label: 'Otwórz w nowej karcie',
      type: 'checkbox',
      admin: {
        condition: (_, siblingData) => siblingData?.type === 'external',
      },
    },
    ...(withAppearance
      ? [
          {
            name: 'appearance',
            label: 'Wygląd',
            type: 'select',
            defaultValue: 'primary',
            options: [
              { label: 'Złoty (główny)', value: 'primary' },
              { label: 'Obramowany (dodatkowy)', value: 'secondary' },
            ],
            admin: {
              condition: (_: unknown, siblingData: LinkSiblingData) => isActive(siblingData),
            },
          } satisfies Field,
        ]
      : []),
  ]
}

export function linkField({
  name = 'link',
  label = 'Link',
  required = false,
  withAppearance = false,
  defaultLabel,
  description,
}: LinkFieldOptions = {}): GroupField {
  return {
    name,
    label,
    type: 'group',
    admin: description ? { description } : undefined,
    fields: linkFields({ required, withAppearance, defaultLabel }),
  }
}
