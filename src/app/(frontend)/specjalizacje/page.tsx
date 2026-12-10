import { connection } from 'next/server'

import { PageHeader } from '@/components/layout/PageHeader'
import { NotSureCta } from '@/components/sections/specializations/NotSureCta'
import { SpecializationsList } from '@/components/sections/specializations/SpecializationsList'
import { getSiteContext, getSiteSettings, getSpecializationCards } from '@/lib/payload/queries'
import { buildMetadata } from '@/lib/seo/buildMetadata'
import { specializationsListPath } from '@/lib/seo/paths'
import { formatCount } from '@/lib/utils/plural'

import type { Metadata } from 'next'

const title = 'Specjalizacje'
const lead =
  'Pomagam osobom prywatnym i małym firmom. Wybierz obszar, który najlepiej opisuje Twoją sytuację – na każdej podstronie znajdziesz, w czym pomagam, jak wygląda sprawa i jakie dokumenty przygotować.'

export async function generateMetadata(): Promise<Metadata> {
  await connection()
  const settings = await getSiteSettings()
  return buildMetadata({
    path: specializationsListPath,
    fallbackTitle: title,
    fallbackDescription: lead,
    settings,
  })
}

export default async function SpecializationsPage() {
  await connection()
  const [specializations, site] = await Promise.all([getSpecializationCards(), getSiteContext()])

  return (
    <>
      <PageHeader
        title={title}
        eyebrow={formatCount(specializations.length, [
          'obszar praktyki',
          'obszary praktyki',
          'obszarów praktyki',
        ])}
        lead={<p>{lead}</p>}
        breadcrumbs={[
          { label: 'Strona główna', href: '/' },
          { label: title, href: specializationsListPath },
        ]}
      />
      <SpecializationsList items={specializations} />
      <NotSureCta phone={site.contact.phone} />
    </>
  )
}
