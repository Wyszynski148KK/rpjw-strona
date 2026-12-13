import { copyFileSync } from 'fs'
import path from 'path'

import { downloadArchiveImage } from './downloadArchiveImage'
import { findLocalImage } from './findLocalImage'

export type ImageSource = 'dysk' | 'archiwum' | 'brak'

export type ImageResolution = {
  source: ImageSource
  detail: string
}

export type ImageRequest = {
  htmlFile: string
  imageUrl: string
  archiveUrl: string | null
  target: string
}

export type ResolverOptions = {
  offline: boolean
  otherFolders: string[]
  pauseBeforeDownloadMs: number
}

function wait(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms))
}

export async function resolveImage(
  { htmlFile, imageUrl, archiveUrl, target }: ImageRequest,
  { offline, otherFolders, pauseBeforeDownloadMs }: ResolverOptions,
): Promise<ImageResolution> {
  const local = findLocalImage(htmlFile, imageUrl, otherFolders)
  if (local) {
    copyFileSync(local.file, target)
    const folder = local.fromOwnFolder
      ? 'folder wpisu'
      : `folder ${path.basename(path.dirname(local.file))}`
    return { source: 'dysk', detail: `${path.basename(local.file)} (${folder})` }
  }
  if (offline) return { source: 'brak', detail: 'brak pliku w _files, tryb --offline' }
  if (!archiveUrl) return { source: 'brak', detail: 'brak pliku w _files i adresu w archiwum' }
  await wait(pauseBeforeDownloadMs)
  const result = await downloadArchiveImage(archiveUrl, target)
  if (result === 'saved') return { source: 'archiwum', detail: archiveUrl }
  const reason = result === 'rate-limited' ? 'archiwum zwraca 429' : 'pobieranie nieudane'
  return { source: 'brak', detail: reason }
}
