import { AuthorBox } from '@/components/blog/AuthorBox'
import { LegalDisclaimer } from '@/components/blog/LegalDisclaimer'
import { PostContent } from '@/components/blog/PostContent'
import { PostCta } from '@/components/blog/PostCta'
import { PostHeader } from '@/components/blog/PostHeader'
import { RelatedPosts } from '@/components/blog/RelatedPosts'
import { ShareButtons } from '@/components/blog/ShareButtons'
import { TableOfContents } from '@/components/blog/TableOfContents'
import { JsonLd } from '@/components/seo/JsonLd'
import { RelatedLinks } from '@/components/seo/RelatedLinks'
import { Container } from '@/components/ui/Container'
import { minTableOfContentsItems } from '@/lib/blog'
import { getAbsoluteUrl } from '@/lib/seo/paths'
import { buildBlogPostingJsonLd } from '@/lib/seo/schema'
import { cx } from '@/lib/utils/cx'

import styles from './PostPage.module.css'
import { toPostView } from './postView'

import type { PostDetail } from '@/lib/payload/queries'
import type { PostCard } from '@/types/blocks'
import type { SiteContext } from '@/types/site'

export type PostPageProps = {
  post: PostDetail
  related: PostCard[]
  site: SiteContext
}

export function PostPage({ post, related, site }: PostPageProps) {
  const view = toPostView(post)
  const url = getAbsoluteUrl(view.path)
  const [mainSpecialization] = view.specializations
  const hasToc = view.headings.length >= minTableOfContentsItems

  return (
    <>
      <article>
        <PostHeader
          title={post.title}
          breadcrumbs={view.breadcrumbs}
          category={view.category}
          authorLine={view.authorName ? `${view.authorName}, radca prawny` : null}
          publishedAt={post.publishedAt}
          updatedAt={view.updatedAt}
          readingTime={post.readingTime}
          image={view.image}
        />
        <Container className={cx(styles.layout, hasToc && styles.withToc)}>
          {hasToc && <TableOfContents headings={view.headings} className={styles.toc} />}
          <div className={styles.main}>
            <PostContent content={view.content} lead={view.lead} />
            <LegalDisclaimer />
            <ShareButtons url={url} title={post.title} />
            {view.authorName && (
              <AuthorBox name={view.authorName} registryNumber={site.contact.registryNumber} />
            )}
            <PostCta
              heading={post.ctaHeading}
              text={post.ctaText}
              specialization={
                mainSpecialization && {
                  name: mainSpecialization.label,
                  href: mainSpecialization.href,
                }
              }
            />
            <RelatedLinks heading="Powiązane specjalizacje" links={view.specializations.slice(1)} />
          </div>
        </Container>
      </article>
      <RelatedPosts posts={related} />
      <JsonLd
        data={buildBlogPostingJsonLd({
          title: post.title,
          description: post.meta?.description || post.excerpt,
          path: view.path,
          publishedAt: post.publishedAt,
          modifiedAt: view.updatedAt,
          authorName: view.authorName,
          image: view.image?.src,
          publisherName: site.contact.officeName,
        })}
      />
    </>
  )
}
