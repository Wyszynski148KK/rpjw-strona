import { hasRole } from './roles'

import type { User } from '@/types/payload-types'
import type { Access, ClientUser } from 'payload'

export const isDeveloper: Access<User> = ({ req: { user } }) => hasRole(user, ['developer'])

export function hiddenFromNonDevelopers({ user }: { user: ClientUser | User | null }): boolean {
  return !hasRole(user as User | null, ['developer'])
}
