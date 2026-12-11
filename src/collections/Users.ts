import type { CollectionConfig } from 'payload'

import { isAdmin } from '../access'

export const Users: CollectionConfig = {
  slug: 'users',
  admin: {
    group: 'Settings & Access',
    hideAPIURL: true,
    description: 'Staff admin accounts with full backend access.',
    useAsTitle: 'email',
    defaultColumns: ['name', 'email'],
  },
  auth: true,
  access: {
    // The very first user is created through Payload's "create first user" screen
    create: isAdmin,
    read: isAdmin,
    update: isAdmin,
    delete: isAdmin,
  },
  fields: [
    // Email and password are added by `auth: true`
    {
      name: 'name',
      type: 'text',
    },
  ],
}
