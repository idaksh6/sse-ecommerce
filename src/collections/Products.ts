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
    group: 'Catalogue',
    hideAPIURL: true,
    description: 'Pipes, collars, fittings, size variants, and INR rates.',
    useAsTitle: 'name',
    defaultColumns: ['name', 'category', 'brand', 'sizes', '_status', 'inStock', 'featured'],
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
            if (
              row?.rate != null &&
              (typeof row.rate !== 'number' || Number.isNaN(row.rate) || row.rate < 0)
            ) {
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
      type: 'tabs',
      tabs: [
        {
          label: 'Product Details',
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
              type: 'row',
              fields: [
                {
                  name: 'inStock',
                  type: 'checkbox',
                  defaultValue: true,
                  label: 'In stock',
                  admin: {
                    width: '50%',
                    components: {
                      Cell: './components/admin/ProductStockCell#ProductStockCell',
                    },
                  },
                },
                {
                  name: 'featured',
                  type: 'checkbox',
                  defaultValue: false,
                  label: 'Featured on homepage',
                  admin: {
                    width: '50%',
                    components: {
                      Cell: './components/admin/ProductFeaturedCell#ProductFeaturedCell',
                    },
                  },
                },
              ],
            },
            {
              type: 'row',
              fields: [
                {
                  name: 'category',
                  type: 'relationship',
                  relationTo: 'categories',
                  required: true,
                  hasMany: false,
                  admin: { width: '50%' },
                },
                {
                  name: 'brand',
                  type: 'relationship',
                  relationTo: 'brands',
                  hasMany: false,
                  admin: { width: '50%' },
                },
              ],
            },
            {
              type: 'row',
              fields: [
                {
                  name: 'shortSpec',
                  type: 'text',
                  admin: {
                    width: '65%',
                    description: 'Short one-line specification shown on product cards.',
                  },
                },
                {
                  name: 'tags',
                  type: 'select',
                  hasMany: true,
                  options: TAG_OPTIONS,
                  admin: { width: '35%' },
                },
              ],
            },
            {
              type: 'row',
              fields: [
                {
                  name: 'images',
                  type: 'upload',
                  relationTo: 'media',
                  hasMany: true,
                  admin: { width: '45%' },
                },
                {
                  name: 'description',
                  type: 'richText',
                  admin: { width: '55%' },
                },
              ],
            },
          ],
        },
        {
          label: 'Sizes & Rates',
          fields: [
            {
              name: 'callForRate',
              type: 'checkbox',
              defaultValue: false,
              label: 'Call for rate',
              admin: {
                description:
                  'When enabled, size rates are optional and customers see "Call for rate".',
              },
            },
            {
              name: 'sizes',
              type: 'array',
              required: true,
              minRows: 1,
              labels: {
                singular: 'Size Variant',
                plural: 'Size Variants',
              },
              admin: {
                components: {
                  Cell: './components/admin/ProductSizesCell#ProductSizesCell',
                  RowLabel: './components/admin/AdminRowLabels#ProductSizeRowLabel',
                },
              },
              fields: [
                {
                  type: 'row',
                  fields: [
                    {
                      name: 'size',
                      type: 'text',
                      required: true,
                      admin: {
                        width: '28%',
                        description: 'e.g. 6 inch, 110 mm',
                      },
                    },
                    {
                      name: 'classOrThickness',
                      type: 'text',
                      label: 'Class / Thickness',
                      admin: {
                        width: '28%',
                        description: 'e.g. Heavy, Class B, 4.5 mm',
                      },
                    },
                    {
                      name: 'rate',
                      type: 'number',
                      min: 0,
                      admin: {
                        width: '22%',
                        description: 'INR (unless Call for rate)',
                      },
                      validate: validateRate,
                    },
                    {
                      name: 'unit',
                      type: 'select',
                      required: true,
                      defaultValue: 'per piece',
                      options: UNIT_OPTIONS,
                      admin: { width: '22%' },
                    },
                  ],
                },
              ],
            },
          ],
        },
      ],
    },
  ],
}
