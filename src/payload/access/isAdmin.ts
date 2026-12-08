import { hasFullAccess } from './roles'

import type { User } from '@/types/payload-types'
import type { Access, FieldAccess } from 'payload'

export const isAdmin: Access<User> = ({ req: { user } }) => hasFullAccess(user)

export const isAdminField: FieldAccess<User> = ({ req: { user } }) => hasFullAccess(user)

export const isAdminOrSelf: Access<User> = ({ req: { user } }) => {
  if (!user) return false
  if (hasFullAccess(user)) return true
  return { id: { equals: user.id } }
}
