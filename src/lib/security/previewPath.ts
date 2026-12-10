export const previewRoute = '/next/preview'

export const exitPreviewRoute = '/next/exit-preview'

const maxPathLength = 2048

export function isSafePreviewPath(path: string | null | undefined): path is string {
  if (!path || path.length > maxPathLength) return false
  if (!path.startsWith('/') || path.startsWith('//')) return false
  if (/[\\\u0000-\u001f]/.test(path)) return false
  return !/^\/[a-z][a-z0-9+.-]*:/i.test(path)
}

export function getPreviewUrl(path: string): string {
  return `${previewRoute}?path=${encodeURIComponent(path)}`
}
