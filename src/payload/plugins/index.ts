import { redirectsPlugin } from '@payloadcms/plugin-redirects'
import { seoPlugin } from '@payloadcms/plugin-seo'

import { isAdminOrEditor } from '@/payload/access'
import { revalidateTags } from '@/payload/hooks/revalidatePage'

import { hideApiTab } from './hideApiTab'

import type { Field, Plugin } from 'payload'

export const redirectsTag = 'redirects'

export const plugins: Plugin[] = [
  seoPlugin({ uploadsCollection: 'media' }),
  redirectsPlugin({
    collections: ['pages', 'specializations', 'posts', 'categories'],
    redirectTypes: ['301'],
    redirectTypeFieldOverride: {
      label: 'Typ przekierowania',
      defaultValue: '301',
      admin: { description: '301 – adres zmienił się na stałe (zalecane dla SEO).' },
    },
    overrides: {
      labels: { singular: 'Przekierowanie', plural: 'Przekierowania 301' },
      admin: {
        group: 'System',
        useAsTitle: 'from',
        components: {
          views: {
            list: { Component: '/components/admin/redirects/RedirectsView#RedirectsView' },
          },
        },
        description:
          'Gdy stary adres ma prowadzić pod nowy. Przekierowania po zmianie sluga dodają się automatycznie. Stary adres zaczyna się od „/”, np. /kontakt.html.',
      },
      access: {
        read: () => true,
        create: isAdminOrEditor,
        update: isAdminOrEditor,
        delete: isAdminOrEditor,
      },
      hooks: {
        ...revalidateTags([redirectsTag]),
      },
      fields: ({ defaultFields }) =>
        defaultFields.map((field) =>
          'name' in field && field.name === 'from'
            ? ({
                ...field,
                label: 'Stary adres',
                admin: {
                  description:
                    'Ścieżka zaczynająca się od „/”, bez domeny, np. /specjalizacje/antywindykacja. Końcowy „/*” obejmuje cały katalog, np. /category/*.',
                },
                validate: (value: unknown) =>
                  typeof value === 'string' && value.startsWith('/')
                    ? true
                    : 'Stary adres musi zaczynać się od „/”, np. /kontakt.html.',
              } as Field)
            : field,
        ),
    },
  }),
  hideApiTab,
]
