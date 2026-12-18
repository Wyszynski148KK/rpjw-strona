const requiredFields: Record<string, string[]> = {
  LegalService: ['name', 'url', 'telephone', 'email', 'address', 'areaServed', 'logo', 'image'],
  Attorney: ['name', 'url', 'telephone', 'address'],
  PostalAddress: ['streetAddress', 'postalCode', 'addressLocality', 'addressCountry'],
  OpeningHoursSpecification: ['dayOfWeek', 'opens', 'closes'],
  Person: ['name'],
  WebSite: ['name', 'url', 'potentialAction'],
  BreadcrumbList: ['itemListElement'],
  ListItem: ['position', 'name'],
  FAQPage: ['mainEntity'],
  Question: ['name', 'acceptedAnswer'],
  Answer: ['text'],
  BlogPosting: [
    'headline',
    'description',
    'author',
    'datePublished',
    'dateModified',
    'image',
    'mainEntityOfPage',
    'publisher',
  ],
  Service: ['name', 'url', 'provider', 'areaServed'],
}

const forbiddenTypes = ['Review', 'AggregateRating']

type JsonObject = Record<string, unknown>

const siteWideTypes = ['LegalService', 'Attorney', 'Person', 'WebSite']

export function expectedTypes(path: string): string[] {
  const types = path === '/' ? siteWideTypes : [...siteWideTypes, 'BreadcrumbList']
  if (/^\/specjalizacje\/[^/]+$/.test(path)) return [...types, 'Service']
  if (/^\/blog\/[^/]+$/.test(path)) return [...types, 'BlogPosting']
  return types
}

function isObject(value: unknown): value is JsonObject {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
}

function isEmpty(value: unknown): boolean {
  return (
    value === undefined ||
    value === null ||
    value === '' ||
    (Array.isArray(value) && value.length === 0)
  )
}

function typesOf(node: JsonObject): string[] {
  return [node['@type']].flat().filter((type): type is string => typeof type === 'string')
}

function collectNodes(value: unknown): JsonObject[] {
  if (Array.isArray(value)) return value.flatMap(collectNodes)
  if (!isObject(value)) return []
  return [value, ...Object.values(value).flatMap(collectNodes)]
}

function mergeById(nodes: JsonObject[]): JsonObject[] {
  const identified = new Map<string, JsonObject>()
  const anonymous: JsonObject[] = []
  for (const node of nodes) {
    const id = node['@id']
    if (typeof id === 'string') identified.set(id, { ...identified.get(id), ...node })
    else anonymous.push(node)
  }
  return [...identified.values(), ...anonymous]
}

function checkNode(node: JsonObject): string[] {
  return typesOf(node).flatMap((type) => {
    if (forbiddenTypes.includes(type)) return [`JSON-LD zawiera niedozwolony typ ${type}`]
    return (requiredFields[type] ?? [])
      .filter((field) => isEmpty(node[field]))
      .map((field) => `JSON-LD ${type}: brak pola ${field}`)
  })
}

export function checkJsonLd(path: string, scripts: string[]): string[] {
  const issues: string[] = []
  const nodes: JsonObject[] = []
  for (const script of scripts) {
    try {
      const data: unknown = JSON.parse(script)
      if (!isObject(data) || data['@context'] !== 'https://schema.org') {
        issues.push('JSON-LD bez @context https://schema.org')
      }
      nodes.push(...collectNodes(data))
    } catch {
      issues.push('JSON-LD nie jest poprawnym JSON-em')
    }
  }
  const found = new Set(nodes.flatMap(typesOf))
  const missing = expectedTypes(path)
    .filter((type) => !found.has(type))
    .map((type) => `brak danych strukturalnych ${type}`)
  return [...issues, ...mergeById(nodes).flatMap(checkNode), ...missing]
}
