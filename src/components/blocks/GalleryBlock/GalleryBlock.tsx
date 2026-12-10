import Image from 'next/image'

import { Reveal } from '@/components/ui/Reveal'
import { Section } from '@/components/ui/Section'
import { imageSizes } from '@/config/imageSizes'
import { getImage } from '@/lib/payload/media'

import styles from './GalleryBlock.module.css'

import type { BlockRenderProps, ImageData } from '@/types/blocks'

export function GalleryBlock({ block, headingId }: BlockRenderProps<'gallery'>) {
  const images = block.images
    .map((image) => getImage(image, 'card'))
    .filter((image): image is ImageData => image !== null)
  if (images.length === 0) return null

  return (
    <Section aria-labelledby={block.heading ? headingId : undefined}>
      {block.heading && (
        <h2 className={`h2 ${styles.title}`} id={headingId}>
          {block.heading}
        </h2>
      )}
      <ul className={styles.grid}>
        {images.map((image) => (
          <Reveal as="li" key={image.src} className={styles.item}>
            <Image
              src={image.src}
              alt={image.alt}
              width={image.width}
              height={image.height}
              sizes={imageSizes.gallery}
              className={styles.image}
            />
          </Reveal>
        ))}
      </ul>
    </Section>
  )
}
