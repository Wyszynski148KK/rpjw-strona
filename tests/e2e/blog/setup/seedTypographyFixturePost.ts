import { heading, paragraph, richText } from '@/payload/seed/lexical'
import { buildSlugIndex } from '@/payload/seed/resolveLinks'
import { findIdBySlug, seedContext } from '@/payload/seed/shared'

import { fixtureSpecializationBySlug, typographyFixturePost } from './blogFixtures'

import type { Payload } from 'payload'

export async function seedTypographyFixturePost(payload: Payload) {
  if (await findIdBySlug(payload, 'posts', typographyFixturePost.slug)) return
  const index = await buildSlugIndex(payload)
  const category = index.categories.get(typographyFixturePost.categorySlug)
  const specialization = index.specializations.get(
    fixtureSpecializationBySlug[typographyFixturePost.categorySlug],
  )
  if (!category || !specialization)
    throw new Error('Brak kategorii lub specjalizacji – uruchom pnpm seed')
  await payload.create({
    collection: 'posts',
    data: {
      title: typographyFixturePost.title,
      slug: typographyFixturePost.slug,
      excerpt: typographyFixturePost.paragraph,
      content: richText(
        paragraph(typographyFixturePost.paragraph),
        heading('h2', 'Kolejny krok'),
        paragraph('Zapisz terminy i zachowaj potwierdzenia nadania.'),
      ),
      publishedAt: typographyFixturePost.publishedAt,
      category,
      relatedSpecializations: [specialization],
      _status: 'published',
    },
    overrideAccess: true,
    context: seedContext,
  })
}
