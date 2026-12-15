import type { CollectionConfig } from 'payload'

import { isSuperAdmin } from '../access'

export const ActivityLogs: CollectionConfig = {
  slug: 'activity-logs',
  admin: {
    group: 'Settings & Access',
    hideAPIURL: true,
    description: 'Audit trail of changes across Enquiries, Products, Categories, Brands, and Customers.',
    useAsTitle: 'summary',
    defaultColumns: ['createdAt', 'action', 'collectionName', 'summary', 'actor'],
    listSearchableFields: ['collectionName', 'summary', 'actor', 'documentId'],
  },
  defaultSort: '-createdAt',
  access: {
    read: isSuperAdmin,
    create: () => false,
    update: () => false,
    delete: isSuperAdmin,
  },
  fields: [
    {
      name: 'action',
      type: 'select',
      required: true,
      index: true,
      options: [
        { label: 'Created', value: 'create' },
        { label: 'Updated', value: 'update' },
        { label: 'Deleted', value: 'delete' },
      ],
    },
    {
      name: 'collectionName',
      type: 'text',
      required: true,
      index: true,
      label: 'Module',
    },
    {
      name: 'documentId',
      type: 'text',
      index: true,
    },
    {
      name: 'summary',
      type: 'text',
      required: true,
    },
    {
      name: 'actor',
      type: 'text',
      required: true,
      index: true,
      label: 'User / Actor',
    },
  ],
}
