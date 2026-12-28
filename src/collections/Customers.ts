import type { CollectionConfig } from 'payload'

import { isAdmin, isAdminOrSelf, isSuperAdmin } from '../access'
import { createActivityHooks } from '../lib/activity-log'
import { isValidIndianMobile, normalizeIndianMobile } from '../lib/mobile'
import { buildPasswordResetEmail, PASSWORD_RESET_SUBJECT } from '../lib/password-reset-email'

export const Customers: CollectionConfig = {
  slug: 'customers',
  admin: {
    group: 'Enquiries',
    hideAPIURL: true,
    description: 'Optional customer accounts for tracking enquiries.',
    useAsTitle: 'name',
    defaultColumns: ['name', 'email', 'mobile', 'place', 'createdAt', 'actions'],
    listSearchableFields: ['name', 'email', 'mobile', 'place'],
  },
  auth: {
    forgotPassword: {
      // At most one reset email a minute per account
      minRequestInterval: 60 * 1000,
      generateEmailSubject: () => PASSWORD_RESET_SUBJECT,
      generateEmailHTML: (args) =>
        buildPasswordResetEmail({
          name: args?.user?.name,
          path: `/reset-password?token=${args?.token ?? ''}`,
        }),
    },
  },
  access: {
    create: () => true,
    read: isAdminOrSelf,
    update: isAdminOrSelf,
    delete: isSuperAdmin,
  },
  hooks: {
    ...createActivityHooks('Customer'),
    beforeValidate: [
      ({ data }) => {
        if (!data) return data
        if (typeof data.mobile === 'string') {
          data.mobile = normalizeIndianMobile(data.mobile)
        }
        return data
      },
    ],
  },
  fields: [
    {
      name: 'name',
      type: 'text',
      required: true,
    },
    {
      name: 'mobile',
      type: 'text',
      required: true,
      index: true,
      validate: (value: string | null | undefined) => {
        if (!value || typeof value !== 'string') return 'Mobile number is required.'
        return isValidIndianMobile(value)
          ? true
          : 'Enter a valid 10-digit Indian mobile number starting with 6–9.'
      },
    },
    {
      name: 'place',
      type: 'text',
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
