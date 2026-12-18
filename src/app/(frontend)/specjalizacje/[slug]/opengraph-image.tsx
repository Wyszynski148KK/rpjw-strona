import { specializationOgImage } from '@/lib/payload/views/ogImages'

type ImageProps = {
  params: Promise<{ slug: string }>
}

export const size = { width: 1200, height: 630 }

export const contentType = 'image/png'

export const alt = 'Grafika z tytułem strony i logo kancelarii'

export const dynamic = 'force-dynamic'

export default async function OpenGraphImage({ params }: ImageProps) {
  const { slug } = await params
  return specializationOgImage(slug)
}
