import { notFound } from 'next/navigation'
import { cache } from 'react'

import { PostPage } from '@/components/blog/PostPage'
import { isDraftRequest } from '@/lib/payload/isDraftRequest'
import {
  getPostBySlug,
  getRelatedPostsForPost,
  getSiteContext,
  getSiteSettings,
} from '@/lib/payload/queries'
import { buildMetadata } from '@/lib/seo/metadata'
import { getDocumentPath } from '@/lib/seo/paths'

import type { Metadata } from 'next'

type PageProps = {
  params: Promise<{ slug: string }>
}

const relatedPostsLimit = 3

const loadPost = cache(async (slug: string) => {
  const draft = await isDraftRequest()
  return getPostBySlug(slug, { draft })
})

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params
  const [post, settings] = await Promise.all([loadPost(slug), getSiteSettings()])
  if (!post) notFound()
  return buildMetadata({
    path: getDocumentPath('posts', post.slug),
    fallbackTitle: post.title,
    fallbackDescription: post.excerpt,
    meta: post.meta,
    settings,
    article: {
      publishedTime: post.publishedAt,
      modifiedTime: post.contentUpdatedAt ?? post.publishedAt,
    },
  })
}

export default async function BlogPostPage({ params }: PageProps) {
  const { slug } = await params
  const post = await loadPost(slug)
  if (!post) notFound()
  const [site, related] = await Promise.all([
    getSiteContext(),
    getRelatedPostsForPost(post, relatedPostsLimit),
  ])

  return <PostPage post={post} related={related} site={site} />
}
