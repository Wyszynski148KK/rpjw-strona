import { AdminNavPanel } from '../AdminNavPanel'
import { getNavGroups } from '../navGroups'

import type { User } from '@/types/payload-types'
import type { Payload } from 'payload'

export type AdminNavProps = {
  payload: Payload
  user?: User | null
}

async function countNewInquiries(payload: Payload): Promise<number> {
  const { totalDocs } = await payload.count({
    collection: 'inquiries',
    overrideAccess: true,
    where: { status: { equals: 'new' } },
  })
  return totalDocs
}

export async function AdminNav({ payload, user }: AdminNavProps) {
  if (!user) return null
  return <AdminNavPanel groups={getNavGroups(user.role, await countNewInquiries(payload))} />
}
