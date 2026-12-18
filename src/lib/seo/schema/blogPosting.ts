import { lawyerJobTitle, lawyerName } from '@/config/lawyer'
import { aboutPath, getAbsoluteUrl } from '@/lib/seo/paths'

import { schemaContext } from './jsonLd'
import { defaultSchemaLogo, lawyerId, organizationReference } from './references'

import type { JsonLdObject } from './jsonLd'

export type BlogPostingSchemaInput = {
  title: string
  description: string
  path: string
  publishedAt?: string | null
  modifiedAt?: string | null
  authorName?: string | null
  image?: string | null
  publisherName: string
}

function authorReference(name: string): JsonLdObject {
  if (name !== lawyerName) return { '@type': 'Person', name }
  return {
    '@type': 'Person',
    '@id': lawyerId(),
    name,
    jobTitle: lawyerJobTitle,
    url: getAbsoluteUrl(aboutPath),
  }
}

export function buildBlogPostingJsonLd({
  title,
  description,
  path,
  publishedAt,
  modifiedAt,
  authorName,
  image,
  publisherName,
}: BlogPostingSchemaInput): JsonLdObject {
  const url = getAbsoluteUrl(path)
  const dateModified = modifiedAt ?? publishedAt
  const data: JsonLdObject = {
    '@context': schemaContext,
    '@type': 'BlogPosting',
    headline: title,
    description,
    url,
    mainEntityOfPage: { '@type': 'WebPage', '@id': url },
    inLanguage: 'pl-PL',
    publisher: organizationReference(publisherName),
    image: image?.startsWith('http') ? image : getAbsoluteUrl(image || defaultSchemaLogo),
  }
  if (publishedAt) data.datePublished = publishedAt
  if (dateModified) data.dateModified = dateModified
  if (authorName) data.author = authorReference(authorName)
  return data
}
