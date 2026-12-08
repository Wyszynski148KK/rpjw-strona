import { hasRole, userRoles } from './roles'

import type { User } from '@/types/payload-types'
import type { Access } from 'payload'

export const isAdminOrEditor: Access<User> = ({ req: { user } }) => hasRole(user, userRoles)
