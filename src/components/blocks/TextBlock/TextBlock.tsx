import { LinkButton } from '@/components/blocks/LinkButton'
import { RichText } from '@/components/blocks/RichText'
import { FramedPhoto } from '@/components/ui/FramedPhoto'
import { Reveal } from '@/components/ui/Reveal'
import { Section } from '@/components/ui/Section'
import { imageSizes } from '@/config/imageSizes'
import { getImage } from '@/lib/payload/media'
import { resolveLink } from '@/lib/payload/resolveLink'
import { fixOrphans } from '@/lib/typography/fixOrphans'
import { cx } from '@/lib/utils/cx'

import styles from './TextBlock.module.css'

import type { BlockRenderProps } from '@/types/blocks'

export function TextBlock({ block, data, headingId }: BlockRenderProps<'text'>) {
  const isDark = block.background === 'dark'
  const withImage = block.variant === 'withImage'
  const button = resolveLink(block.button, data.site.contact)
  const image = withImage ? getImage(block.image, 'portrait') : null

  const content = (
    <div className={styles.content}>
      {block.eyebrow && <span className="eyebrow">{fixOrphans(block.eyebrow)}</span>}
      {block.heading && (
        <h2 className={`h2 ${styles.title}`} id={headingId}>
          {fixOrphans(block.heading)}
        </h2>
      )}
      <RichText data={block.content} prose={!withImage} className={styles.body} />
      {button && (
        <LinkButton
          link={button}
          variant={isDark ? 'goldline' : 'line'}
          className={styles.button}
        />
      )}
    </div>
  )

  return (
    <Section
      tone={isDark ? 'ink' : 'white'}
      aria-labelledby={block.heading ? headingId : undefined}
    >
      <Reveal className={cx(withImage ? styles.withImage : styles.plain)}>
        {withImage && (
          <FramedPhoto
            image={image ?? undefined}
            side="left"
            sizes={imageSizes.aboutPhoto}
            className={styles.photo}
          />
        )}
        {content}
      </Reveal>
    </Section>
  )
}
