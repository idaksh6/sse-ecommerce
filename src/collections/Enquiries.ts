import { randomBytes } from 'crypto'
import type { CollectionConfig } from 'payload'

import { isAdmin, isSuperAdmin } from '../access'
import { createActivityHooks } from '../lib/activity-log'
import { isValidIndianMobile, normalizeIndianMobile } from '../lib/mobile'

function generateReferenceCode(): string {
  const now = new Date()
  const y = now.getFullYear()
  const m = String(now.getMonth() + 1).padStart(2, '0')
  const d = String(now.getDate()).padStart(2, '0')
  const rand = randomBytes(2).toString('hex').toUpperCase()
  return `SSE-${y}${m}${d}-${rand}`
}

export const Enquiries: CollectionConfig = {
  slug: 'enquiries',
  admin: {
    group: 'Enquiries',
    hideAPIURL: true,
    description: 'Customer quote requests from Cart and Product pages.',
    useAsTitle: 'name',
    defaultColumns: ['referenceCode', 'createdAt', 'name', 'mobile', 'place', 'items', 'status', 'source', 'actions'],
    listSearchableFields: ['name', 'mobile', 'referenceCode', 'place'],
  },
  defaultSort: '-createdAt',
  access: {
    // Public cannot read, list, edit, delete, or POST directly to /api/enquiries.
    // Signed-in customers can read their own enquiries; admins can do everything.
    read: ({ req: { user } }) => {
      if (user?.collection === 'users') return true
      if (user?.collection === 'customers') {
        return {
          customer: {
            equals: user.id,
          },
        }
      }
      return false
    },
    create: isAdmin,
    update: isAdmin,
    delete: isSuperAdmin,
  },
  hooks: {
    ...createActivityHooks('Enquiry'),
    beforeValidate: [
      ({ data, operation }) => {
        if (!data) return data
        if (operation === 'create' && !data.referenceCode) {
          data.referenceCode = generateReferenceCode()
        }
        if (typeof data.mobile === 'string') {
          data.mobile = normalizeIndianMobile(data.mobile)
        }
        return data
      },
    ],
  },
  fields: [
    {
      type: 'row',
      fields: [
        {
          name: 'referenceCode',
          type: 'text',
          unique: true,
          index: true,
          access: {
            update: () => false,
          },
          admin: {
            width: '40%',
            readOnly: true,
            description: 'Auto-generated enquiry reference number.',
          },
        },
        {
          name: 'name',
          type: 'text',
          required: true,
          access: {
            update: () => false,
          },
          admin: { width: '60%' },
        },
      ],
    },
    {
      type: 'row',
      fields: [
        {
          name: 'mobile',
          type: 'text',
          required: true,
          index: true,
          access: {
            update: () => false,
          },
          admin: { width: '50%' },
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
          required: true,
          access: {
            update: () => false,
          },
          admin: { width: '50%' },
        },
      ],
    },
    {
      name: 'note',
      type: 'textarea',
      access: {
        update: () => false,
      },
    },
    {
      name: 'itemsSummary',
      type: 'ui',
      admin: {
        components: {
          Field: './components/admin/EnquiryItemsSummaryField#EnquiryItemsSummaryField',
        },
      },
    },
    {
      name: 'items',
      type: 'array',
      required: true,
      minRows: 1,
      access: {
        update: () => false,
      },
      admin: {
        initCollapsed: true,
        components: {
          Cell: './components/admin/EnquiryItemsCell#EnquiryItemsCell',
        },
      },
      fields: [
        {
          name: 'product',
          type: 'relationship',
          relationTo: 'products',
          hasMany: false,
        },
        {
          name: 'productName',
          type: 'text',
          required: true,
        },
        {
          name: 'size',
          type: 'text',
          required: true,
        },
        {
          name: 'qty',
          type: 'number',
          required: true,
          min: 1,
        },
        {
          name: 'unit',
          type: 'text',
        },
        {
          name: 'rate',
          type: 'number',
          min: 0,
        },
      ],
    },
    {
      name: 'quickContact',
      type: 'ui',
      admin: {
        position: 'sidebar',
        components: {
          Field: './components/admin/EnquiryActionsField#EnquiryActionsField',
        },
      },
    },
    // Unnamed groups only arrange the edit page: field names and database columns stay the same
    {
      type: 'group',
      label: 'Follow-up',
      admin: { position: 'sidebar' },
      fields: [
        {
          name: 'status',
          type: 'select',
          required: true,
          defaultValue: 'new',
          index: true,
          options: [
            { label: 'New', value: 'new' },
            { label: 'Called', value: 'called' },
            { label: 'Quoted', value: 'quoted' },
            { label: 'Won', value: 'won' },
            { label: 'Lost', value: 'lost' },
          ],
          admin: {
            components: {
              Cell: './components/admin/EnquiryStatusCell#EnquiryStatusCell',
            },
          },
        },
        {
          name: 'staffNotes',
          type: 'textarea',
          label: 'Internal Notes',
          admin: {
            description: 'Follow-up notes, quoted rates, or delivery details.',
          },
        },
      ],
    },
    {
      type: 'group',
      label: 'Where it came from',
      admin: { position: 'sidebar' },
      fields: [
        {
          name: 'source',
          type: 'select',
          required: true,
          defaultValue: 'cart',
          access: {
            update: () => false,
          },
          options: [
            { label: 'Cart', value: 'cart' },
            { label: 'Quick Form', value: 'quick_form' },
            { label: 'Product Page', value: 'product_page' },
          ],
        },
        {
          name: 'customer',
          type: 'relationship',
          relationTo: 'customers',
          hasMany: false,
          index: true,
          access: {
            update: () => false,
          },
          admin: {
            description: 'Optional registered customer account (blank for guest enquiries).',
          },
        },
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
