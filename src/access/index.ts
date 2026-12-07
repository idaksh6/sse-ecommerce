import type { Access } from 'payload'

/** Any signed-in CMS user (all CMS users are Admins). */
export const isAdmin: Access = ({ req: { user } }) => Boolean(user)

/** Signed-in Admin sees all documents; public sees published documents only. */
export const isAdminOrPublished: Access = ({ req: { user } }) => {
  if (user) return true
  return {
    _status: {
      equals: 'published',
    },
  }
}
