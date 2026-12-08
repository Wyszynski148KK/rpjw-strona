import { hasFullAccess } from '@/payload/access'

import type { User } from '@/types/payload-types'
import type { FieldAccess } from 'payload'

export const canManageApiKey: FieldAccess<User> = ({ req: { user }, doc }) =>
  hasFullAccess(user) && doc?.role === 'developer'
