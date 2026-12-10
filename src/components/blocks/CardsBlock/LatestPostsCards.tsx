import Image from 'next/image'
import Link from 'next/link'

import { BlockHead } from '@/components/blocks/BlockHead'
import { LinkButton } from '@/components/blocks/LinkButton'
import { Icon } from '@/components/ui/Icon'
import { Reveal } from '@/components/ui/Reveal'
import { Section } from '@/components/ui/Section'
import { Tag } from '@/components/ui/Tag'
import { imageSizes } from '@/config/imageSizes'
import { resolveLink } from '@/lib/payload/resolveLink'

import styles from './LatestPostsCards.module.css'

import type { CardsVariantProps } from './types'

export function LatestPostsCards({ block, data, headingId }: CardsVariantProps) {
  const posts = data.latestPosts.slice(0, block.limit ?? data.latestPosts.length)
  const showAll = resolveLink(block.showAllButton, data.site.contact)
  if (posts.length === 0) return null
  const Title = block.heading ? 'h3' : 'h2'

  return (
    <Section aria-labelledby={block.heading ? headingId : undefined}>
      <BlockHead
        eyebrow={block.eyebrow}
        heading={block.heading}
        subtitle={block.subtitle}
        headingId={headingId}
      />
      <div className={styles.grid}>
        {posts.map((post) => (
          <Reveal key={post.id} as="article" className={styles.cell}>
            <Link href={post.href} className={styles.card}>
              {post.image && (
                <Image
                  src={post.image.src}
                  alt={post.image.alt}
                  width={post.image.width}
                  height={post.image.height}
                  sizes={imageSizes.card}
                  className={styles.image}
                />
              )}
              <span className={styles.body}>
                {post.category && <Tag className={styles.tag}>{post.category}</Tag>}
                <Title className={`h4 ${styles.title}`}>{post.title}</Title>
                <span className={styles.excerpt}>{post.excerpt}</span>
                <span className={styles.more}>
                  Czytaj artykuł
                  <Icon name="arrow-right" size={18} />
                </span>
              </span>
            </Link>
          </Reveal>
        ))}
      </div>
      {showAll && (
        <div className={styles.actions}>
          <LinkButton link={showAll} variant="line" />
        </div>
      )}
    </Section>
  )
}
