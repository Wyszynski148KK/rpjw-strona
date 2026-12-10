import { notFound } from 'next/navigation'
import { cache } from 'react'

import { SpecializationPage } from '@/components/sections/specialization/SpecializationPage'
import { isDraftRequest } from '@/lib/payload/isDraftRequest'
import {
  getRelatedPosts,
  getSiteContext,
  getSiteSettings,
  getSpecializationBySlug,
} from '@/lib/payload/queries'
import { toSpecializationCard } from '@/lib/payload/queries/getSpecializationCards'
import { buildMetadata } from '@/lib/seo/buildMetadata'
import { getDocumentPath } from '@/lib/seo/paths'
import { specializationMetaTitle } from '@/payload/plugins/seoGenerators'

import type { Specialization } from '@/types/payload-types'
import type { Metadata } from 'next'

type PageProps = {
  params: Promise<{ slug: string }>
}

const relatedPostsLimit = 4

const loadSpecialization = cache(async (slug: string) => {
  const draft = await isDraftRequest()
  return getSpecializationBySlug(slug, { draft })
})

function isPublishedRelation(value: number | Specialization): value is Specialization {
  return typeof value === 'object' && value._status !== 'draft'
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params
  const [specialization, settings] = await Promise.all([
    loadSpecialization(slug),
    getSiteSettings(),
  ])
  if (!specialization) notFound()
  return buildMetadata({
    path: getDocumentPath('specializations', specialization.slug),
    fallbackTitle: specialization.name,
    fallbackDescription: specialization.lead,
    meta: {
      ...specialization.meta,
      title: specialization.meta?.title || specializationMetaTitle(specialization.name),
    },
    settings,
  })
}

export default async function SpecializationRoute({ params }: PageProps) {
  const { slug } = await params
  const specialization = await loadSpecialization(slug)
  if (!specialization) notFound()
  const [site, posts] = await Promise.all([
    getSiteContext(),
    getRelatedPosts(specialization.id, relatedPostsLimit),
  ])
  const related = (specialization.relatedSpecializations ?? [])
    .filter(isPublishedRelation)
    .map(toSpecializationCard)

  return (
    <SpecializationPage
      specialization={specialization}
      related={related}
      posts={posts}
      site={site}
    />
  )
}
