import type { CollectionConfig } from 'payload'

export const EnquiryRateLimits: CollectionConfig = {
  slug: 'enquiry-rate-limits',
  admin: {
    hidden: true,
  },
  access: {
    read: () => false,
    create: () => false,
    update: () => false,
    delete: () => false,
  },
  fields: [
    {
      name: 'keyHash',
      type: 'text',
      required: true,
      index: true,
    },
    {
      name: 'kind',
      type: 'select',
      required: true,
      options: ['mobile', 'ip'],
      index: true,
    },
  ],
}
