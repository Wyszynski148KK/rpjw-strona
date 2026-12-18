import { MetaImageField, OverviewField } from '@payloadcms/plugin-seo/fields'

import type { Tab, TextareaField, TextField, UploadField } from 'payload'

export const metaLengthLimits = {
  title: { minLength: 50, maxLength: 60 },
  description: { minLength: 100, maxLength: 155 },
} as const

type MetaKind = keyof typeof metaLengthLimits

function metaTextField(
  kind: MetaKind,
  label: string,
  description: string,
): TextField | TextareaField {
  const admin = {
    description,
    components: {
      Field: {
        path: '/components/admin/SeoMetaField#SeoMetaField',
        clientProps: { kind, ...metaLengthLimits[kind] },
      },
    },
  }
  return kind === 'title'
    ? { name: 'title', label, type: 'text', admin }
    : { name: 'description', label, type: 'textarea', admin }
}

function describeUploadField<T extends UploadField>(
  field: T,
  label: string,
  description: string,
): T {
  return { ...field, label, admin: { ...field.admin, description } }
}

export function seoTab(): Tab {
  return {
    label: 'SEO',
    description:
      'Jak strona wygląda w Google. Puste pola uzupełnią się automatycznie przy zapisie – przycisk „Wygeneruj automatycznie” wstawia propozycję.',
    fields: [
      {
        name: 'meta',
        label: 'SEO',
        type: 'group',
        fields: [
          OverviewField({
            titlePath: 'meta.title',
            descriptionPath: 'meta.description',
            imagePath: 'meta.image',
          }),
          metaTextField('title', 'Meta title (tytuł w Google)', 'Najlepiej 50–60 znaków.'),
          metaTextField(
            'description',
            'Meta description (opis w Google)',
            'Najlepiej 100–155 znaków. Zachęca do kliknięcia w wynik wyszukiwania.',
          ),
          describeUploadField(
            MetaImageField({ relationTo: 'media', hasGenerateFn: false }),
            'Obrazek przy udostępnianiu (OG)',
            'Obrazek 1200 × 630 px pokazywany np. na Facebooku. Puste = obrazek domyślny z ustawień albo grafika z tytułem tworzona automatycznie.',
          ),
          {
            name: 'preview',
            type: 'ui',
            admin: {
              components: {
                Field: {
                  path: '/components/admin/SeoPreview#SeoPreview',
                  clientProps: { titlePath: 'meta.title', descriptionPath: 'meta.description' },
                },
              },
            },
          },
          {
            name: 'canonical',
            label: 'Adres kanoniczny (canonical)',
            type: 'text',
            admin: {
              description:
                'Zostaw puste – strona wskaże sama siebie. Wypełnij tylko, gdy ta sama treść jest pod innym adresem.',
            },
          },
          {
            name: 'noindex',
            label: 'Ukryj w Google (noindex)',
            type: 'checkbox',
            defaultValue: false,
            admin: {
              description:
                'Zaznacz tylko wtedy, gdy strona nie powinna pojawiać się w wynikach wyszukiwania.',
            },
          },
        ],
      },
    ],
  }
}
