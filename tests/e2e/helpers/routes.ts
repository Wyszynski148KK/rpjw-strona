import { test } from '@playwright/test'

import { deviceProjects } from './projects'

import type { TestInfo } from '@playwright/test'

export const pageRoutes = [
  '/',
  '/specjalizacje',
  '/specjalizacje/spory-z-bankami',
  '/specjalizacje/egzekucja-komornicza',
  '/oferta',
  '/o-mnie',
  '/kontakt',
  '/umow-spotkanie',
  '/regulamin',
  '/polityka-prywatnosci',
  '/polityka-cookies',
  '/rodo',
  '/mapa-strony',
  '/dziekujemy',
  '/blog',
  '/szukaj',
]

export const bookingPath = '/umow-spotkanie'

const pendingRoutePatterns: RegExp[] = []

export function isPendingRoute(path: string): boolean {
  return pendingRoutePatterns.some((pattern) => pattern.test(path))
}

export function toInternalPath(href: string): string | null {
  if (!href.startsWith('/') || href.startsWith('//')) return null
  const path = href.split(/[?#]/)[0] || '/'
  if (/^\/(admin|api|next|_next)(\/|$)/.test(path)) return null
  return path
}

export function skipOutsideDeviceProjects(testInfo: TestInfo) {
  test.skip(
    !deviceProjects.includes(testInfo.project.name),
    'Strony sprawdzamy na urządzeniach z listy projektów',
  )
}
