import { Link } from '@payloadcms/ui'

import { DrawerAwareList, pickDefaultListProps } from '@/components/admin/lists/DrawerAwareList'

import { SpecializationsOrder } from '../SpecializationsOrder'

import type { OrderedItem } from '../SpecializationsOrder'
import type { AdminListProps } from '@/components/admin/lists/types'

export async function SpecializationsView(props: AdminListProps) {
  const { payload } = props
  const path = `${payload.config.routes.admin}/collections/specializations`
  const { docs } = await payload.find({
    collection: 'specializations',
    sort: '_order',
    pagination: false,
    depth: 0,
  })
  const items: OrderedItem[] = docs.map((doc) => ({
    id: doc.id,
    name: doc.name,
    orderKey: doc._order ?? '',
    isDraft: doc._status !== 'published',
    needsReview: Boolean(doc.needsReview),
    aiGenerated: Boolean(doc.aiGenerated),
    aiVerified: Boolean(doc.aiVerified),
  }))

  return (
    <DrawerAwareList defaultList={pickDefaultListProps(props)}>
      <div className="adm-main">
        <div className="adm-head">
          <div>
            <h1>Specjalizacje</h1>
            <p>Przeciągnij uchwyt lub użyj strzałek, aby zmienić kolejność w menu i na stronie.</p>
          </div>
          <Link href={`${path}/create`} prefetch={false} className="abtn abtn-p">
            + Nowa specjalizacja
          </Link>
        </div>
        <SpecializationsOrder items={items} path={path} />
      </div>
    </DrawerAwareList>
  )
}
