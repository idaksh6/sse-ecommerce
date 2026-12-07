import { APIError, type CollectionConfig, type NumberFieldSingleValidation } from 'payload'

import { isAdmin, isAdminOrPublished } from '../access'
import { slugBeforeValidate } from '../lib/slug'

const UNIT_OPTIONS = [
  { label: 'Per piece', value: 'per piece' },
  { label: 'Per metre', value: 'per metre' },
  { label: 'Per kg', value: 'per kg' },
  { label: 'Per length', value: 'per length' },
]

const TAG_OPTIONS = [
  { label: 'Borewell', value: 'borewell' },
  { label: 'Collar', value: 'collar' },
  { label: 'PVC', value: 'pvc' },
  { label: 'GI', value: 'gi' },
  { label: 'MS', value: 'ms' },
  { label: 'Plumbing', value: 'plumbing' },
  { label: 'Fittings', value: 'fittings' },
]

type SizeRow = {
  size?: string | null
  classOrThickness?: string | null
  rate?: number | null
  unit?: string | null
}

const validateRate: NumberFieldSingleValidation = (value, { data, operation }) => {
  const doc = data as { callForRate?: boolean } | undefined
  const hasCallForRate = Boolean(doc && 'callForRate' in doc)
  const callForRate = Boolean(doc?.callForRate)

  if (value == null) {
    if (operation === 'create' || hasCallForRate) {
      return callForRate ? true : 'Rate is required unless "Call for rate" is enabled.'
    }
    return true
  }
  if (typeof value !== 'number' || Number.isNaN(value) || value < 0) {
    return 'Rate must be 0 or greater.'
  }
  return true
}

export const Products: CollectionConfig = {
  slug: 'products',
  admin: {
    useAsTitle: 'name',
    defaultColumns: ['name', 'category', 'brand', '_status', 'inStock', 'featured'],
  },
  defaultSort: '-createdAt',
  versions: {
    drafts: true,
  },
  access: {
    read: isAdminOrPublished,
    create: isAdmin,
    update: isAdmin,
    delete: isAdmin,
  },
  hooks: {
    beforeValidate: [
      ({ data, originalDoc }) => {
        if (!data) return data
        const callForRate = Boolean(
          'callForRate' in data ? data.callForRate : originalDoc?.callForRate,
        )
        const sizes = ('sizes' in data ? data.sizes : originalDoc?.sizes) as SizeRow[] | undefined

        if (Array.isArray(sizes)) {
          for (const row of sizes) {
            if (row?.rate != null && (typeof row.rate !== 'number' || Number.isNaN(row.rate) || row.rate < 0)) {
              throw new APIError('Size rate must be 0 or greater.', 400)
            }
            if (!callForRate && (row?.rate === null || row?.rate === undefined)) {
              throw new APIError(
                'Rate is required on every size unless "Call for rate" is enabled.',
                400,
              )
            }
          }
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
      name: 'slug',
      type: 'text',
      required: true,
      unique: true,
      index: true,
      hooks: {
        beforeValidate: [slugBeforeValidate('name')],
      },
      admin: {
        description: 'Auto-generated from name if left blank.',
      },
    },
    {
      name: 'category',
      type: 'relationship',
      relationTo: 'categories',
      required: true,
      hasMany: false,
    },
    {
      name: 'brand',
      type: 'relationship',
      relationTo: 'brands',
      hasMany: false,
    },
    {
      name: 'images',
      type: 'upload',
      relationTo: 'media',
      hasMany: true,
    },
    {
      name: 'shortSpec',
      type: 'text',
      admin: {
        description: 'Short one-line specification shown on product cards.',
      },
    },
    {
      name: 'description',
      type: 'richText',
    },
    {
      name: 'callForRate',
      type: 'checkbox',
      defaultValue: false,
      label: 'Call for rate',
      admin: {
        description: 'When enabled, size rates are optional and customers see "Call for rate".',
      },
    },
    {
      name: 'sizes',
      type: 'array',
      required: true,
      minRows: 1,
      fields: [
        {
          name: 'size',
          type: 'text',
          required: true,
          admin: {
            description: 'e.g. 6 inch, 110 mm, 1.5 inch',
          },
        },
        {
          name: 'classOrThickness',
          type: 'text',
          label: 'Class / Thickness',
          admin: {
            description: 'e.g. Heavy, Class B, 4.5 mm, Schedule 40',
          },
        },
        {
          name: 'rate',
          type: 'number',
          min: 0,
          admin: {
            description: 'Required unless "Call for rate" is checked.',
          },
          validate: validateRate,
        },
        {
          name: 'unit',
          type: 'select',
          required: true,
          defaultValue: 'per piece',
          options: UNIT_OPTIONS,
        },
      ],
    },
    {
      name: 'inStock',
      type: 'checkbox',
      defaultValue: true,
      label: 'In stock',
    },
    {
      name: 'featured',
      type: 'checkbox',
      defaultValue: false,
    },
    {
      name: 'tags',
      type: 'select',
      hasMany: true,
      options: TAG_OPTIONS,
    },
  ],
}
