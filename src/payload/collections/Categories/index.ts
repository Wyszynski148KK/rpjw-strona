import { anyone, isAdminOrEditor } from '@/payload/access'
import { seoTab } from '@/payload/fields/seo'
import { slugField } from '@/payload/fields/slug'
import { createRedirectOnSlugChange } from '@/payload/hooks/createRedirectOnSlugChange'
import { fillSeoDefaults } from '@/payload/hooks/fillSeoDefaults'
import { notifyIndexNow } from '@/payload/hooks/notifyIndexNow'
import { revalidatePage } from '@/payload/hooks/revalidatePage'

import { countPosts } from './hooks/countPosts'
import { preventDeleteWithPosts } from './hooks/preventDeleteWithPosts'

import type { CollectionConfig } from 'payload'

const revalidation = revalidatePage('categories')

const indexNow = notifyIndexNow('categories')

export const Categories: CollectionConfig = {
  slug: 'categories',
  labels: { singular: 'Kategoria', plural: 'Kategorie' },
  admin: {
    group: 'Treści',
    useAsTitle: 'name',
    defaultColumns: ['name', 'slug', 'postCount'],
    description:
      'Kategorie bloga. Kategorii z wpisami nie da się usunąć – najpierw przenieś wpisy.',
  },
  access: {
    read: anyone,
    create: isAdminOrEditor,
    update: isAdminOrEditor,
    delete: isAdminOrEditor,
  },
  hooks: {
    beforeChange: [fillSeoDefaults('categories')],
    beforeDelete: [preventDeleteWithPosts],
    afterChange: [
      ...revalidation.afterChange,
      createRedirectOnSlugChange('categories'),
      ...indexNow.afterChange,
    ],
    afterDelete: [...revalidation.afterDelete, ...indexNow.afterDelete],
  },
  fields: [
    {
      name: 'name',
      label: 'Nazwa',
      type: 'text',
      required: true,
      unique: true,
    },
    {
      type: 'tabs',
      tabs: [
        {
          label: 'Treść',
          fields: [
            {
              name: 'description',
              label: 'Opis',
              type: 'textarea',
              admin: {
                description: 'Krótki opis na stronie kategorii (/blog/kategoria/…) i dla Google.',
              },
            },
          ],
        },
        seoTab(),
      ],
    },
    slugField({ sourceField: 'name', urlPrefix: '/blog/kategoria/' }),
    {
      name: 'postCount',
      label: 'Liczba wpisów',
      type: 'number',
      virtual: true,
      hooks: { afterRead: [countPosts] },
      admin: { position: 'sidebar', readOnly: true },
    },
  ],
}
