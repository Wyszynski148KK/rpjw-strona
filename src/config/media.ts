import path from 'path'

export const containerMediaDir = '/app/media'

export function resolveMediaDir(
  configuredDir: string | undefined = process.env.MEDIA_DIR,
  cwd: string = process.cwd(),
): string {
  const dir = configuredDir?.trim()
  if (!dir) return path.resolve(cwd, 'media')
  return path.resolve(cwd, dir)
}
