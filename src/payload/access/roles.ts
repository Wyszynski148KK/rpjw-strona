import type { User } from '@/types/payload-types'

export const userRoles = ['admin', 'developer'] as const

export type UserRole = (typeof userRoles)[number]

export const fullAccessRoles: readonly UserRole[] = userRoles

export function hasRole(
  user: Pick<User, 'role'> | null | undefined,
  roles: readonly UserRole[],
): boolean {
  return Boolean(user?.role && roles.includes(user.role))
}

export function hasFullAccess(user: Pick<User, 'role'> | null | undefined): boolean {
  return hasRole(user, fullAccessRoles)
}
