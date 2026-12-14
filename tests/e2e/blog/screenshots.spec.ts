import path from 'node:path'

import { test } from '@playwright/test'

import { isDesktopProject } from '../helpers/projects'
import {
  inheritanceOldPostSlug,
  postWithoutImagePath,
  specializationWithPostsPath,
} from './setup/blogFixtures'

const screenshotWidths = [1440, 768, 375] as const

const screenshotPages = [
  { name: 'wpis-odrzucenie-spadku', path: `/blog/${inheritanceOldPostSlug}` },
  { name: 'wpis-bez-obrazka', path: postWithoutImagePath },
  { name: 'specjalizacja-powiazane-wpisy', path: specializationWithPostsPath },
] as const

const maxScreenshotHeight = 30_000

const partialScreenshotHeight = 7_000

const screenshotDir = path.join(process.cwd(), 'test-results', 'blog-screenshots')

test.describe('Zrzuty wpisu i powiązanych wpisów', () => {
  test.skip(!process.env.BLOG_SCREENSHOTS, 'tylko na żądanie: BLOG_SCREENSHOTS=1')

  for (const width of screenshotWidths) {
    test(`zrzuty ${width} px`, async ({ browser }, testInfo) => {
      test.skip(!isDesktopProject(testInfo), 'szerokości okna ustawiane w teście')
      test.setTimeout(120_000)
      const isMobile = width < 768
      const context = await browser.newContext({
        viewport: { width, height: 900 },
        isMobile,
        hasTouch: isMobile,
        locale: 'pl-PL',
        reducedMotion: 'reduce',
        deviceScaleFactor: 1,
      })
      const page = await context.newPage()
      for (const screen of screenshotPages) {
        await page.goto(screen.path, { waitUntil: 'load' })
        await page.evaluate(() => document.fonts.ready)
        await page.evaluate(async () => {
          const images = [...document.images]
          for (const image of images) image.loading = 'eager'
          await Promise.all(
            images
              .filter((image) => !image.complete)
              .map(
                (image) =>
                  new Promise((resolve) => {
                    image.addEventListener('load', resolve, { once: true })
                    image.addEventListener('error', resolve, { once: true })
                  }),
              ),
          )
        })
        const ending = await page.evaluate(() => {
          const start = document.querySelector('[aria-label="O autorze"], [data-tone="dark"] h2.h3')
          const related = document.querySelector('[data-post-card]')?.closest('section')
          if (!start || !related) return null
          const top = start.getBoundingClientRect().top + window.scrollY - 80
          const bottom = related.getBoundingClientRect().bottom + window.scrollY
          return { top, height: bottom - top }
        })
        if (ending) {
          await page.screenshot({
            path: path.join(
              screenshotDir,
              `${testInfo.project.name}-${screen.name}-${width}-koniec.png`,
            ),
            fullPage: true,
            clip: { x: 0, y: ending.top, width, height: ending.height },
          })
        }
        const height = await page.evaluate(() => document.documentElement.scrollHeight)
        const file = (suffix: string) =>
          path.join(screenshotDir, `${testInfo.project.name}-${screen.name}-${width}${suffix}.png`)
        if (height <= maxScreenshotHeight) {
          await page.screenshot({ path: file(''), fullPage: true })
          continue
        }
        await page.setViewportSize({ width, height: partialScreenshotHeight })
        await page.evaluate(() => window.scrollTo(0, 0))
        await page.screenshot({ path: file('-gora') })
        await page.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight))
        await page.screenshot({ path: file('-dol') })
        await page.setViewportSize({ width, height: 900 })
      }
      await context.close()
    })
  }
})
