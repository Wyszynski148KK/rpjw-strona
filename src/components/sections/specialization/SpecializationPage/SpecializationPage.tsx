import { PageHeader } from '@/components/layout/PageHeader'
import { ConsultationCta } from '@/components/sections/specialization/ConsultationCta'
import { RelatedContent } from '@/components/sections/specialization/RelatedContent'
import { SpecializationContent } from '@/components/sections/specialization/SpecializationContent'
import { StickyAside } from '@/components/sections/specialization/StickyAside'
import { JsonLd } from '@/components/seo/JsonLd'
import { Container } from '@/components/ui/Container'
import { getBookingHref } from '@/lib/calcom/bookingLink'
import { getDocumentPath, specializationsListPath } from '@/lib/seo/paths'
import { buildServiceJsonLd } from '@/lib/seo/schema'
import { fixOrphans } from '@/lib/typography/fixOrphans'

import styles from './SpecializationPage.module.css'

import type { PostCard, SpecializationCard } from '@/types/blocks'
import type { Specialization } from '@/types/payload-types'
import type { SiteContext } from '@/types/site'

export type SpecializationPageProps = {
  specialization: Specialization
  related: SpecializationCard[]
  posts: PostCard[]
  site: SiteContext
}

export function SpecializationPage({
  specialization,
  related,
  posts,
  site,
}: SpecializationPageProps) {
  const path = getDocumentPath('specializations', specialization.slug)
  const bookingHref = getBookingHref(specialization.name)

  return (
    <>
      <PageHeader
        title={specialization.name}
        lead={<p>{fixOrphans(specialization.lead)}</p>}
        icon={specialization.icon}
        breadcrumbs={[
          { label: 'Strona główna', href: '/' },
          { label: 'Specjalizacje', href: specializationsListPath },
          { label: specialization.name, href: path },
        ]}
      />
      <Container className={styles.withAside}>
        <article>
          <SpecializationContent specialization={specialization} />
          <ConsultationCta phone={site.contact.phone} bookingHref={bookingHref} />
        </article>
        <StickyAside contact={site.contact} bookingHref={bookingHref} />
      </Container>
      <RelatedContent specializations={related} posts={posts} />
      <JsonLd
        data={buildServiceJsonLd({
          name: specialization.name,
          description: specialization.lead,
          path,
          providerName: site.contact.officeName,
        })}
      />
    </>
  )
}
