import { mkdirSync } from 'fs'
import path from 'path'

export const containerMediaDir = '/app/media'

const standaloneServerDir = path.join('.next', 'standalone')

export function resolveProjectRoot(cwd: string = process.cwd()): string {
  const resolved = path.resolve(cwd)
  return resolved.endsWith(path.sep + standaloneServerDir)
    ? path.resolve(resolved, '..', '..')
    : resolved
}

export function resolveMediaDir(
  configuredDir: string | undefined = process.env.MEDIA_DIR,
  cwd: string = process.cwd(),
): string {
  const dir = configuredDir?.trim() || 'media'
  return path.resolve(resolveProjectRoot(cwd), dir)
}

export function ensureMediaDir(dir: string = resolveMediaDir()): string {
  mkdirSync(dir, { recursive: true })
  return dir
}
