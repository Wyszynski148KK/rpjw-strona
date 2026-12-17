import { expect, test } from '@playwright/test'

import { nbsp, nbspAfterOrphan, orphanWithSpace, paragraphsOf } from '../helpers/typography'
import { typographyFixturePostPath } from './setup/blogFixtures'

test('wpis: po „ i”, „ w”, „ z” jest twarda spacja (HTML z serwera)', async ({ request }) => {
  const paragraphs = await paragraphsOf(request, typographyFixturePostPath)
  const text = paragraphs.join('\n')
  expect(text).toMatch(nbspAfterOrphan)
  expect(text).toContain(`umowę i${nbsp}aneksy w${nbsp}dokumentach z${nbsp}banku`)
  expect(paragraphs.filter((paragraph) => orphanWithSpace.test(paragraph))).toEqual([])
})
