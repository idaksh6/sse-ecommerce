import { APIError, type CollectionConfig, type Where } from 'payload'

import { isAdmin, isSuperAdmin } from '../access'
import { createActivityHooks } from '../lib/activity-log'
import { slugBeforeValidate } from '../lib/slug'

const extractRelationId = (rel: unknown): number | string | null => {
  if (rel == null) return null
  if (typeof rel === 'object' && 'id' in rel) {
    return (rel as { id: number | string }).id
  }
  if (typeof rel === 'string' || typeof rel === 'number') return rel
  return null
}

export const Categories: CollectionConfig = {
  slug: 'categories',
  admin: {
    group: 'Catalogue',
    hideAPIURL: true,
    description: 'Organize products into categories and optional subcategories.',
    useAsTitle: 'name',
    defaultColumns: ['name', 'parent', 'slug', 'actions'],
  },
  defaultSort: 'sortOrder',
  access: {
    read: () => true,
    create: isAdmin,
    update: isAdmin,
    delete: isSuperAdmin,
  },
  hooks: {
    ...createActivityHooks('Category'),
    beforeValidate: [
      async ({ data, originalDoc, req }) => {
        if (!data || !('parent' in data)) return data
        const parentId = extractRelationId(data.parent)
        if (parentId == null) return data

        if (originalDoc?.id && String(parentId) === String(originalDoc.id)) {
          throw new APIError('A category cannot be its own parent.', 400)
        }

        const parentDoc = await req.payload.findByID({
          collection: 'categories',
          id: parentId,
          depth: 0,
          overrideAccess: true,
          req,
        })
        if (parentDoc?.parent) {
          throw new APIError('Categories support only one level of nesting (cannot nest under a subcategory).', 400)
        }

        if (originalDoc?.id) {
          const children = await req.payload.count({
            collection: 'categories',
            where: { parent: { equals: originalDoc.id } },
            overrideAccess: true,
            req,
          })
          if (children.totalDocs > 0) {
            throw new APIError('A category that already has subcategories cannot become a subcategory.', 400)
          }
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
          name: 'name',
          type: 'text',
          required: true,
          admin: {
            width: '55%',
            components: {
              Cell: './components/admin/CategoryNameCell#CategoryNameCell',
            },
          },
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
          name: 'parent',
          type: 'relationship',
          relationTo: 'categories',
          hasMany: false,
          filterOptions: ({ id }): Where =>
            id
              ? { and: [{ id: { not_equals: id } }, { parent: { exists: false } }] }
              : { parent: { exists: false } },
          admin: {
            width: '45%',
            description: 'Optional top-level parent category (one level of nesting only).',
          },
        },
        {
          name: 'image',
          type: 'upload',
          relationTo: 'media',
          admin: { width: '55%' },
        },
        {
          name: 'sortOrder',
          type: 'number',
          defaultValue: 0,
          admin: {
            width: '35%',
            hidden: true,
            description: 'Lower numbers appear first.',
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
