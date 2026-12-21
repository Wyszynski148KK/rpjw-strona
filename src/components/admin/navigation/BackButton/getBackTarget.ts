export function getBackTarget(section: string): string {
  const [kind, slug, document, ...rest] = section.split('/').filter(Boolean)
  if (kind === 'collections' && slug && document) {
    return rest.length > 0 ? `/collections/${slug}/${document}` : `/collections/${slug}`
  }
  if (kind === 'globals' && slug && document) return `/globals/${slug}`
  return ''
}
