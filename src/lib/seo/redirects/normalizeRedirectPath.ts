export function normalizeRedirectPath(path: string): string {
  const [pathname = '/'] = path.trim().split(/[?#]/)
  let decoded = pathname
  try {
    decoded = decodeURIComponent(pathname)
  } catch {
    decoded = pathname
  }
  const withLeadingSlash = decoded.startsWith('/') ? decoded : `/${decoded}`
  const withoutTrailingSlash = withLeadingSlash.replace(/\/+$/, '')
  return (withoutTrailingSlash || '/').toLowerCase()
}
