import { expect, test } from '@playwright/test'

import { expectNoAxeViolations } from '../helpers/axe'
import { sitemapUrls } from '../helpers/sitemap'

const shardCount = 6

for (let shard = 0; shard < shardCount; shard += 1) {
  test(`trasy z sitemapy bez błędów WCAG 2.1 AA (część ${shard + 1} z ${shardCount})`, async ({
    page,
    request,
  }) => {
    test.setTimeout(180_000)
    const paths = (await sitemapUrls(request)).map((url) => new URL(url).pathname)
    expect(paths.length).toBeGreaterThan(20)
    for (const path of paths.filter((_, index) => index % shardCount === shard)) {
      await test.step(path, async () => {
        const response = await page.goto(path)
        expect(response?.status(), path).toBe(200)
        await expectNoAxeViolations(page)
      })
    }
  })
}
