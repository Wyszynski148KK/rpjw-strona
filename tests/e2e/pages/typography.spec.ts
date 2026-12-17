import { expect, test } from '@playwright/test'

import { skipOutsideDeviceProjects } from '../helpers/routes'
import { nbspAfterOrphan, orphanWithSpace, paragraphsOf } from '../helpers/typography'

test.beforeEach(({}, testInfo) => skipOutsideDeviceProjects(testInfo))

test('specjalizacja: po „ i”, „ w”, „ z” jest twarda spacja (HTML z serwera)', async ({
  request,
}) => {
  const paragraphs = await paragraphsOf(request, '/specjalizacje/spory-z-bankami')
  expect(paragraphs.join('\n')).toMatch(nbspAfterOrphan)
  expect(paragraphs.filter((paragraph) => orphanWithSpace.test(paragraph))).toEqual([])
})
