import { existsSync, readdirSync, statSync } from 'fs'
import path from 'path'

export type LocalImage = {
  file: string
  fromOwnFolder: boolean
}

const imageExtensionPattern = /\.(jpe?g|png|webp|gif|avif)$/i

const unrelatedImagePatterns = [
  /logo/i,
  /favicon/i,
  /icon/i,
  /apple-touch/i,
  /wayback/i,
  /^wm[-_]/i,
  /^\d{6,}_\d+_\d+_n/i,
]

function safeDecode(value: string): string {
  try {
    return decodeURIComponent(value)
  } catch {
    return value
  }
}

export function uploadFileName(url: string): string {
  const pathname = url.split(/[?#]/)[0] ?? ''
  return safeDecode(pathname.split('/').pop() ?? '')
    .normalize('NFC')
    .toLowerCase()
}

export function imageStem(fileName: string): string {
  return fileName
    .normalize('NFC')
    .toLowerCase()
    .replace(imageExtensionPattern, '')
    .replace(/-\d+x\d+$/, '')
    .replace(/-scaled$/, '')
}

export function isPostImageCandidate(fileName: string): boolean {
  if (!imageExtensionPattern.test(fileName)) return false
  return !unrelatedImagePatterns.some((pattern) => pattern.test(fileName))
}

export function filesFolderFor(htmlFile: string): string {
  return htmlFile.replace(/\.html?$/i, '_files')
}

function fileSize(file: string): number {
  return statSync(file).size
}

function findInFolder(folder: string, imageUrl: string): string | null {
  if (!existsSync(folder)) return null
  const wanted = uploadFileName(imageUrl)
  if (!wanted) return null
  const candidates = readdirSync(folder).filter(isPostImageCandidate)
  const exact = candidates.find((file) => file.normalize('NFC').toLowerCase() === wanted)
  if (exact) return path.join(folder, exact)
  const wantedStem = imageStem(wanted)
  const matching = candidates
    .filter((file) => imageStem(file) === wantedStem)
    .map((file) => path.join(folder, file))
    .sort((a, b) => fileSize(b) - fileSize(a))
  return matching[0] ?? null
}

export function findLocalImage(
  htmlFile: string,
  imageUrl: string,
  otherFolders: string[] = [],
): LocalImage | null {
  const ownFolder = filesFolderFor(htmlFile)
  const own = findInFolder(ownFolder, imageUrl)
  if (own) return { file: own, fromOwnFolder: true }
  for (const folder of otherFolders) {
    if (folder === ownFolder) continue
    const found = findInFolder(folder, imageUrl)
    if (found) return { file: found, fromOwnFolder: false }
  }
  return null
}
