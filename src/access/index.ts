import type { Access, FieldAccess, Where } from 'payload'

/**
 * Every user in the `users` collection is a workshop administrator.
 * There is no public sign-up: users are created only by the seed script or by
 * an existing admin from /admin.
 */
export const isAdmin: Access = ({ req }) => Boolean(req.user)

export const isAdminField: FieldAccess = ({ req }) => Boolean(req.user)

export const anyone: Access = () => true

export const nobody: Access = () => false

/**
 * Admins see everything; the public only sees documents with `visible: true`.
 */
export const adminOrVisible: Access = ({ req }) => {
  if (req.user) return true
  const where: Where = { visible: { equals: true } }
  return where
}
