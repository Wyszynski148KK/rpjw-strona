import { pageOgImage } from '@/lib/payload/views/ogImages'
import { bookingPageSlug } from '@/lib/seo/paths'

export const size = { width: 1200, height: 630 }

export const contentType = 'image/png'

export const alt = 'Grafika z tytułem strony i logo kancelarii'

export const dynamic = 'force-dynamic'

export default function OpenGraphImage() {
  return pageOgImage(bookingPageSlug)
}
