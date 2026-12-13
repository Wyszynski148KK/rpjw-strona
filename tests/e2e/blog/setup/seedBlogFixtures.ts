import { getPayload } from 'payload'

import config from '@payload-config'

import { heading, paragraph, richText, table } from '@/payload/seed/lexical'
import { requestAppRevalidation } from '@/payload/seed/requestAppRevalidation'
import { buildSlugIndex } from '@/payload/seed/resolveLinks'
import { findIdBySlug, seedContext } from '@/payload/seed/shared'

import {
  draftOldPostSlug,
  fixturePosts,
  fixtureSpecializationBySlug,
  wideContentFixturePost,
  wideContentLongUrl,
  wideContentLongWord,
} from './blogFixtures'

import type { FixturePost } from './blogFixtures'
import type { Payload } from 'payload'

function wideContent() {
  return [
    paragraph('Pełny adres dokumentu: ', { text: wideContentLongUrl, href: wideContentLongUrl }),
    paragraph(`Długie słowo bez spacji: ${wideContentLongWord}.`),
    table([
      ['Etap postępowania', 'Termin', 'Opłata', 'Podstawa prawna', 'Uwagi', 'Dokumenty'],
      [
        'Sprzeciw od nakazu zapłaty',
        'dwa tygodnie od doręczenia',
        'brak',
        'art. 505 Kodeksu postępowania cywilnego',
        wideContentLongUrl,
        'odpis nakazu, pełnomocnictwo, dowody wpłat',
      ],
    ]),
  ]
}

function fixtureContent(post: FixturePost) {
  return richText(
    paragraph(`Treść wpisu „${post.title}” przygotowana do testów automatycznych.`),
    ...(post.slug === wideContentFixturePost.slug ? wideContent() : []),
    heading('h2', 'Od czego zacząć'),
    paragraph('Zbierz dokumenty i sprawdź terminy.'),
    heading('h3', 'Jakie dokumenty przygotować'),
    paragraph('Umowę, korespondencję i potwierdzenia wpłat.'),
    heading('h2', 'Co dalej'),
    paragraph('Przeanalizuj odpowiedź drugiej strony.'),
  )
}

async function seedFixturePosts(payload: Payload) {
  const index = await buildSlugIndex(payload)
  for (const post of fixturePosts) {
    if (await findIdBySlug(payload, 'posts', post.slug)) continue
    const category = index.categories.get(post.categorySlug)
    const specialization = index.specializations.get(fixtureSpecializationBySlug[post.categorySlug])
    if (!category || !specialization)
      throw new Error('Brak kategorii lub specjalizacji – uruchom pnpm seed')
    await payload.create({
      collection: 'posts',
      data: {
        title: post.title,
        slug: post.slug,
        excerpt: `Zajawka wpisu „${post.title}”.`,
        content: fixtureContent(post),
        publishedAt: post.publishedAt,
        category,
        relatedSpecializations: [specialization],
        _status: 'published',
      },
      overrideAccess: true,
      context: seedContext,
    })
  }
}

async function unpublishOldPost(payload: Payload) {
  const id = await findIdBySlug(payload, 'posts', draftOldPostSlug)
  if (!id) throw new Error('Brak starego wpisu – uruchom pnpm seed:old-posts')
  await payload.update({
    collection: 'posts',
    id,
    data: { _status: 'draft' },
    overrideAccess: true,
    context: seedContext,
  })
}

const payload = await getPayload({ config })

try {
  await seedFixturePosts(payload)
  await unpublishOldPost(payload)
  await requestAppRevalidation(payload.logger)
  process.exit(0)
} catch (error) {
  payload.logger.error({ err: error, msg: 'Dane testowe bloga – błąd' })
  process.exit(1)
}
