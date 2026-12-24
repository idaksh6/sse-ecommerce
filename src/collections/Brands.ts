import type { CollectionConfig } from 'payload'

import { isAdmin, isSuperAdmin } from '../access'
import { createActivityHooks } from '../lib/activity-log'
import { slugBeforeValidate } from '../lib/slug'

export const Brands: CollectionConfig = {
  slug: 'brands',
  admin: {
    group: 'Catalogue',
    hideAPIURL: true,
    description: 'Partner brands and Authorized Brands marquee logos.',
    useAsTitle: 'name',
    defaultColumns: ['name', 'slug', 'showInAuthorizedBrands', 'actions'],
  },
  defaultSort: 'name',
  access: {
    read: () => true,
    create: isAdmin,
    update: isAdmin,
    delete: isSuperAdmin,
  },
  hooks: createActivityHooks('Brand'),
  fields: [
    {
      type: 'row',
      fields: [
        {
          name: 'name',
          type: 'text',
          required: true,
          admin: { width: '55%' },
        },
        {
          name: 'slug',
          type: 'text',
          required: true,
          unique: true,
          index: true,
          hooks: {
            beforeValidate: [slugBeforeValidate('name')],
          },
          admin: {
            width: '45%',
            description: 'Auto-generated from name if left blank.',
          },
        },
      ],
    },
    {
      name: 'logo',
      type: 'upload',
      relationTo: 'media',
    },
    {
      name: 'showInAuthorizedBrands',
      type: 'checkbox',
      defaultValue: true,
      label: 'Show in Authorized Brands',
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
