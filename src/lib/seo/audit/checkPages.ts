import { checkJsonLd } from './checkJsonLd'

import type { AuditedPage, AuditInput, AuditIssue } from './types'

export const titleRange = { min: 30, max: 60 }

export const descriptionRange = { min: 70, max: 160 }

type Range = { min: number; max: number }

function lengthIssue(label: string, value: string, { min, max }: Range): string[] {
  const { length } = value
  if (length >= min && length <= max) return []
  return [`${label} ma ${length} znaków (wymagane ${min}–${max}): „${value}”`]
}

function canonicalIssue({ path, canonical }: AuditedPage, siteUrl: string): string[] {
  const expected = path === '/' ? siteUrl : `${siteUrl}${path}`
  return canonical === expected ? [] : [`canonical ${canonical ?? 'brak'} zamiast ${expected}`]
}

export function checkPage(page: AuditedPage, siteUrl: string): string[] {
  if (page.status !== 200) {
    return [
      `adres z sitemapy zwraca status ${page.status}${page.location ? ` → ${page.location}` : ''}`,
    ]
  }
  return [
    ...(page.h1Count === 1 ? [] : [`liczba nagłówków H1: ${page.h1Count} (wymagany 1)`]),
    ...lengthIssue('title', page.title, titleRange),
    ...lengthIssue('description', page.description, descriptionRange),
    ...canonicalIssue(page, siteUrl),
    ...page.noindexSignals.map((signal) => `strona z sitemapy ma ${signal}`),
    ...(page.openGraphImage ? [] : ['brak og:image']),
    ...page.images.filter(({ hasAlt }) => !hasAlt).map(({ src }) => `obraz bez alt: ${src}`),
    ...checkJsonLd(page.path, page.jsonLd),
  ]
}

function findDuplicates(pages: AuditedPage[], field: 'title' | 'description'): AuditIssue[] {
  const paths = new Map<string, string[]>()
  for (const page of pages) {
    if (page[field]) paths.set(page[field], [...(paths.get(page[field]) ?? []), page.path])
  }
  return [...paths]
    .filter(([, duplicates]) => duplicates.length > 1)
    .map(([value, duplicates]) => ({
      path: duplicates.join(', '),
      message: `zduplikowany ${field}: „${value}”`,
    }))
}

export function checkPages({ siteUrl, sitemapPaths, pages }: AuditInput): AuditIssue[] {
  const audited = sitemapPaths.flatMap((path) => pages.get(path) ?? [])
  return [
    ...audited.flatMap((page) =>
      checkPage(page, siteUrl).map((message) => ({ path: page.path, message })),
    ),
    ...findDuplicates(audited, 'title'),
    ...findDuplicates(audited, 'description'),
  ]
}
