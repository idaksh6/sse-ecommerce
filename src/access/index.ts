import type { Access } from 'payload'

/** Any signed-in CMS staff user (`users` collection). */
export const isAdmin: Access = ({ req: { user } }) => user?.collection === 'users'

/** Staff user with `admin` role (existing users without a role default to admin). */
export const isSuperAdmin: Access = ({ req: { user } }) =>
  user?.collection === 'users' && (!('role' in user) || !user.role || user.role === 'admin')

/** Signed-in Admin sees all documents; public sees published documents only. */
export const isAdminOrPublished: Access = ({ req: { user } }) => {
  if (user?.collection === 'users') return true
  return {
    _status: {
      equals: 'published',
    },
  }
}

/** Admin or the signed-in customer who owns the document. */
export const isAdminOrSelf: Access = ({ req: { user } }) => {
  if (!user) return false
  if (user.collection === 'users') return true
  return {
    id: {
      equals: user.id,
    },
  }
}
