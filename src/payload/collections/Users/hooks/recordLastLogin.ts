import type { CollectionAfterLoginHook } from 'payload'

export const recordLastLogin: CollectionAfterLoginHook = async ({ req, user }) => {
  try {
    await req.payload.update({
      collection: 'users',
      id: user.id,
      data: { lastLoginAt: new Date().toISOString() },
      req,
      overrideAccess: true,
    })
  } catch (error) {
    req.payload.logger.error({ err: error, msg: 'Nie udało się zapisać daty ostatniego logowania' })
  }
  return user
}
