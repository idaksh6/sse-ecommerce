import type { CollectionConfig } from 'payload'

import { isAdmin, isSuperAdmin } from '../access'
import { buildPasswordResetEmail, PASSWORD_RESET_SUBJECT } from '../lib/password-reset-email'

export const Users: CollectionConfig = {
  slug: 'users',
  admin: {
    group: 'Settings & Access',
    hideAPIURL: true,
    description: 'Staff admin accounts with full backend access.',
    useAsTitle: 'email',
    defaultColumns: ['name', 'email', 'role', 'actions'],
  },
  auth: {
    forgotPassword: {
      generateEmailSubject: () => PASSWORD_RESET_SUBJECT,
      // Payload's own email has no website address in the link
      generateEmailHTML: (args) =>
        buildPasswordResetEmail({
          name: args?.user?.name,
          path: `/admin/reset/${args?.token ?? ''}`,
        }),
    },
  },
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
      defaultValue: 'admin',
      options: [
        { label: 'Admin', value: 'admin' },
        { label: 'Manager', value: 'manager' },
        { label: 'Staff', value: 'staff' },
      ],
    },
    {
      name: 'actions',
      type: 'ui',
      label: 'Actions',
      admin: {
        components: {
          Cell: './components/admin/EditActionCell#EditActionCell',
        },
      },
    },
  ],
}
