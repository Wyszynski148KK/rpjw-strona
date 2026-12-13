import { existsSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from 'fs'
import path from 'path'

import { getArchiveTimestamp, toArchiveImageUrl } from './archiveUrl'
import { buildOldPostRecord, imageFileName } from './buildOldPostRecord'
import { decodeViewSource } from './decodeViewSource'
import { filesFolderFor } from './findLocalImage'
import { printImageReport } from './imageReport'
import { oldBlogAssetsDir, oldBlogDataFile, oldBlogSourceDir } from './oldBlogPaths'
import { resolveImage } from './resolveImage'

import type { ImageReportEntry } from './imageReport'
import type { OldPostRecord } from './oldPostRecord'
import type { ResolverOptions } from './resolveImage'

const pauseBeforeDownloadMs = 5_000

function readArguments(argv: string[]) {
  const args = argv.filter((arg) => arg !== '--')
  const offline = args.includes('--offline')
  const directory = args.find((arg) => !arg.startsWith('--'))
  return { offline, sourceDir: directory ? path.resolve(directory) : oldBlogSourceDir }
}

function archiveUrlFor(sourceUrl: string | null, imageUrl: string): string | null {
  const timestamp = sourceUrl ? getArchiveTimestamp(sourceUrl) : null
  return timestamp && /^https?:\/\//i.test(imageUrl) ? toArchiveImageUrl(timestamp, imageUrl) : null
}

async function main() {
  const { offline, sourceDir } = readArguments(process.argv.slice(2))
  const files = readdirSync(sourceDir)
    .filter((file) => /\.html?$/i.test(file))
    .sort()
  const otherFolders = files
    .map((file) => filesFolderFor(path.join(sourceDir, file)))
    .filter((folder) => existsSync(folder))
  const options: ResolverOptions = { offline, otherFolders, pauseBeforeDownloadMs }
  mkdirSync(oldBlogAssetsDir, { recursive: true })
  if (offline) console.log('Tryb --offline: bez pobierania z web.archive.org')

  const records: OldPostRecord[] = []
  const report: ImageReportEntry[] = []
  for (const file of files) {
    const htmlFile = path.join(sourceDir, file)
    const { html, sourceUrl } = decodeViewSource(readFileSync(htmlFile, 'utf8'))
    const built = buildOldPostRecord(html, sourceUrl)
    const { record } = built
    console.log(`• ${record.title} → /blog/${record.slug}`)
    built.warnings.forEach((warning) => console.warn(`  ! ${warning}`))

    const featured =
      built.imageUrl && record.image
        ? await resolveImage(
            {
              htmlFile,
              imageUrl: built.imageUrl,
              archiveUrl: built.imageArchiveUrl,
              target: path.join(oldBlogAssetsDir, record.image.file),
            },
            options,
          )
        : { source: 'brak' as const, detail: 'brak obrazka wyróżniającego w HTML' }
    console.log(`  obrazek wyróżniający: ${featured.source} – ${featured.detail}`)

    const contentImages = []
    for (const [index, imageUrl] of built.contentImageUrls.entries()) {
      const target = path.join(
        oldBlogAssetsDir,
        imageFileName(`${record.slug}-tresc-${index + 1}`, imageUrl),
      )
      const resolution = await resolveImage(
        { htmlFile, imageUrl, archiveUrl: archiveUrlFor(sourceUrl, imageUrl), target },
        options,
      )
      console.log(`  obrazek w treści ${index + 1}: ${resolution.source} – ${resolution.detail}`)
      contentImages.push(resolution)
    }

    records.push({ ...record, image: featured.source === 'brak' ? null : record.image })
    report.push({ title: record.title, slug: record.slug, featured, contentImages })
  }

  records.sort((a, b) => a.publishedAt.localeCompare(b.publishedAt))
  writeFileSync(oldBlogDataFile, `${JSON.stringify(records, null, 2)}\n`)
  console.log(
    `Zapisano ${records.length} wpisów do ${path.relative(process.cwd(), oldBlogDataFile)}`,
  )
  printImageReport(report)
}

await main()
