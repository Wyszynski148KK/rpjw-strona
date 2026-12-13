import { connection } from 'next/server'

import { SearchView } from '@/components/sections/search/SearchView'
import { normalizeSearchQuery, queryParam } from '@/lib/blog'
import { getSiteSettings, searchSite } from '@/lib/payload/queries'
import { buildMetadata } from '@/lib/seo/buildMetadata'
import { searchPath } from '@/lib/seo/paths'

import type { RawSearchParams } from '@/lib/blog'
import type { Metadata } from 'next'

type PageProps = {
  searchParams: Promise<RawSearchParams>
}

const title = 'Wyniki wyszukiwania'

export async function generateMetadata(): Promise<Metadata> {
  await connection()
  const settings = await getSiteSettings()
  return buildMetadata({ path: searchPath, fallbackTitle: title, settings, noindex: true })
}

export default async function SearchPage({ searchParams }: PageProps) {
  const query = normalizeSearchQuery((await searchParams)[queryParam])
  const results = await searchSite(query)
  return <SearchView query={query} results={results} />
}
