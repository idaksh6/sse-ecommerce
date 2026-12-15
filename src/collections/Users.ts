import type { CollectionConfig } from 'payload'

import { isAdmin, isSuperAdmin } from '../access'

export const Users: CollectionConfig = {
  slug: 'users',
  admin: {
    group: 'Settings & Access',
    hideAPIURL: true,
    description: 'Staff admin accounts with full backend access.',
    useAsTitle: 'email',
    defaultColumns: ['name', 'email', 'role'],
  },
  auth: true,
  access: {
    // The very first user is created through Payload's "create first user" screen
    create: isSuperAdmin,
    read: isAdmin,
    update: isSuperAdmin,
    delete: isSuperAdmin,
  },
  fields: [
    // Email and password are added by `auth: true`
    {
      name: 'name',
      type: 'text',
    },
    {
      name: 'role',
      type: 'select',
      required: true,
      defaultValue: 'admin',
      options: [
        { label: 'Admin', value: 'admin' },
        { label: 'Manager', value: 'manager' },
        { label: 'Staff', value: 'staff' },
      ],
    },
  ],
}
