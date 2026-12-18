import { notFound } from 'next/navigation'

import { renderOgImage } from '@/components/seo/OgImage'
import {
  getCategoryBySlug,
  getPageBySlug,
  getPostBySlug,
  getSpecializationBySlug,
} from '@/lib/payload/queries'
import { homePageSlug } from '@/lib/seo/paths'

const homeImageTitle = 'Radca Prawny Jerzy Wyszyński'

export async function pageOgImage(slug: string): Promise<Response> {
  const page = await getPageBySlug(slug)
  if (!page) notFound()
  if (page.slug === homePageSlug) {
    return renderOgImage({ title: homeImageTitle, eyebrow: 'Kancelaria Radcy Prawnego' })
  }
  return renderOgImage({ title: page.pageHeader?.heading || page.title })
}

export async function specializationOgImage(slug: string): Promise<Response> {
  const specialization = await getSpecializationBySlug(slug)
  if (!specialization) notFound()
  return renderOgImage({ title: specialization.name, eyebrow: 'Specjalizacja' })
}

export async function postOgImage(slug: string): Promise<Response> {
  const post = await getPostBySlug(slug)
  if (!post) notFound()
  return renderOgImage({ title: post.title, eyebrow: 'Blog' })
}

export async function categoryOgImage(slug: string): Promise<Response> {
  const category = await getCategoryBySlug(slug)
  if (!category) notFound()
  return renderOgImage({ title: category.name, eyebrow: 'Blog' })
}
