import { APIError, type GlobalConfig, type UploadFieldSingleValidation } from 'payload'

import { isAdmin } from '../access'
import {
  HERO_BANNER_RULES,
  MAX_HERO_SLIDES,
  PROMO_BANNER_RULES,
  validateBannerLink,
  validateBannerMediaValue,
} from '../lib/banner-validation'

const validateHeroImage: UploadFieldSingleValidation = (value, { req }) =>
  validateBannerMediaValue(value, HERO_BANNER_RULES, req)

const validatePromoImage: UploadFieldSingleValidation = (value, { req }) =>
  validateBannerMediaValue(value, PROMO_BANNER_RULES, req)

const WHY_ICON_OPTIONS = [
  { label: 'Delivery Truck (Same-day Dispatch)', value: 'local_shipping' },
  { label: 'Verified Badge (Assured Quality)', value: 'verified' },
  { label: 'Award Medal (Trusted Brands)', value: 'workspace_premium' },
  { label: 'Support Agent (Dedicated Support)', value: 'support_agent' },
  { label: 'Inventory (Ready Stock)', value: 'inventory_2' },
  { label: 'Speed (Fast Turnaround)', value: 'speed' },
]

export const SiteContent: GlobalConfig = {
  slug: 'site-content',
  label: 'Site Content',
  admin: {
    group: 'Content',
    description:
      'Manage homepage hero slides (max 5), promo banners, Why SSE Hardware?, and Authorized Brands headings.',
  },
  access: {
    read: isAdmin,
    update: isAdmin,
  },
  hooks: {
    beforeValidate: [
      ({ data }) => {
        if (data && Array.isArray(data.heroSlides) && data.heroSlides.length > MAX_HERO_SLIDES) {
          throw new APIError(
            `You can add at most ${MAX_HERO_SLIDES} hero banner slides.`,
            400,
          )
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
          label: 'Hero Slides (Max 5)',
          description: 'Configure up to 5 homepage hero slides.',
          fields: [
            {
              name: 'heroSlides',
              type: 'array',
              label: 'Hero Banner Slides',
              maxRows: MAX_HERO_SLIDES,
              labels: {
                singular: 'Hero Slide',
                plural: 'Hero Slides',
              },
              admin: {
                initCollapsed: true,
                description:
                  'Maximum 5 slides. Images must be landscape, at least 1200×500 px (recommended 1280×720 px), and under 2 MB.',
                components: {
                  RowLabel: './components/admin/AdminRowLabels#HeroSlideRowLabel',
                },
              },
              fields: [
                {
                  type: 'row',
                  fields: [
                    {
                      name: 'isActive',
                      type: 'checkbox',
                      label: 'Active (show on homepage)',
                      defaultValue: true,
                      admin: { width: '40%' },
                    },
                    {
                      name: 'chip',
                      type: 'text',
                      label: 'Badge / Eyebrow Chip',
                      maxLength: 50,
                      admin: {
                        width: '60%',
                        description: 'e.g. All under one roof',
                      },
                    },
                  ],
                },
                {
                  name: 'image',
                  type: 'upload',
                  relationTo: 'media',
                  required: true,
                  validate: validateHeroImage,
                  admin: {
                    description:
                      'Landscape banner image: min 1200×500 px, recommended 1280×720 px (16:9), max 2 MB (JPG/PNG/WebP).',
                  },
                },
                {
                  type: 'row',
                  fields: [
                    {
                      name: 'heading',
                      type: 'text',
                      required: true,
                      maxLength: 100,
                      admin: {
                        width: '65%',
                        description:
                          'Main slide headline, e.g. Trusted Borewell MS & GI Casing Pipes',
                      },
                    },
                    {
                      name: 'headingAccent',
                      type: 'text',
                      label: 'Highlighted Words (optional)',
                      maxLength: 40,
                      admin: {
                        width: '35%',
                        description:
                          'Phrase inside heading to highlight in orange, e.g. MS & GI',
                      },
                    },
                  ],
                },
                {
                  name: 'subtitle',
                  type: 'textarea',
                  maxLength: 240,
                  admin: {
                    description: 'Short description shown below the headline.',
                  },
                },
                {
                  type: 'row',
                  fields: [
                    {
                      name: 'primaryButtonLabel',
                      type: 'text',
                      label: 'Primary Button Label',
                      maxLength: 32,
                      admin: {
                        width: '40%',
                        description: 'Defaults to Enquiry Now if blank',
                      },
                    },
                    {
                      name: 'primaryButtonLink',
                      type: 'text',
                      label: 'Primary Button Link',
                      validate: validateBannerLink,
                      admin: {
                        width: '60%',
                        description: 'e.g. /categories, #categories, or https://wa.me/...',
                      },
                    },
                  ],
                },
                {
                  type: 'row',
                  fields: [
                    {
                      name: 'secondaryButtonLabel',
                      type: 'text',
                      label: 'Secondary Button Label (optional)',
                      maxLength: 32,
                      admin: { width: '40%' },
                    },
                    {
                      name: 'secondaryButtonLink',
                      type: 'text',
                      label: 'Secondary Button Link (optional)',
                      validate: validateBannerLink,
                      admin: { width: '60%' },
                    },
                  ],
                },
                {
                  name: 'trustBullets',
                  type: 'array',
                  label: 'Trust Highlights (max 3)',
                  maxRows: 3,
                  admin: {
                    components: {
                      RowLabel: './components/admin/AdminRowLabels#TrustBulletRowLabel',
                    },
                  },
                  fields: [
                    {
                      name: 'label',
                      type: 'text',
                      required: true,
                      maxLength: 30,
                    },
                  ],
                },
              ],
            },
          ],
        },
        {
          label: 'Promo Banners',
          description:
            'Manage the mid-page Strip Promo, PVC Feature Banner, Yard Support CTA, and Visit Our Yards Banner.',
          fields: [
            {
              name: 'stripBanner',
              type: 'group',
              label: 'Mid-Page Strip Promo',
              fields: [
                {
                  name: 'image',
                  type: 'upload',
                  relationTo: 'media',
                  validate: validatePromoImage,
                  admin: {
                    description:
                      'Wide landscape banner: min 1200×250 px, recommended 1800×350 px, max 2 MB.',
                  },
                },
                {
                  type: 'row',
                  fields: [
                    {
                      name: 'chip',
                      type: 'text',
                      maxLength: 40,
                      admin: { width: '35%' },
                    },
                    {
                      name: 'heading',
                      type: 'text',
                      maxLength: 90,
                      admin: { width: '65%' },
                    },
                  ],
                },
                {
                  type: 'row',
                  fields: [
                    {
                      name: 'buttonLabel',
                      type: 'text',
                      maxLength: 32,
                      admin: { width: '40%' },
                    },
                    {
                      name: 'buttonLink',
                      type: 'text',
                      validate: validateBannerLink,
                      admin: { width: '60%' },
                    },
                  ],
                },
              ],
            },
            {
              name: 'pvcBanner',
              type: 'group',
              label: 'PVC & Casing Feature Banner',
              fields: [
                {
                  name: 'image',
                  type: 'upload',
                  relationTo: 'media',
                  validate: validatePromoImage,
                  admin: {
                    description:
                      'Wide landscape banner: min 1200×250 px, recommended 2000×520 px, max 2 MB.',
                  },
                },
                {
                  type: 'row',
                  fields: [
                    {
                      name: 'chip',
                      type: 'text',
                      maxLength: 40,
                      admin: { width: '35%' },
                    },
                    {
                      name: 'heading',
                      type: 'text',
                      maxLength: 90,
                      admin: { width: '65%' },
                    },
                  ],
                },
                {
                  name: 'subtitle',
                  type: 'text',
                  maxLength: 180,
                },
                {
                  type: 'row',
                  fields: [
                    {
                      name: 'buttonLabel',
                      type: 'text',
                      maxLength: 32,
                      admin: { width: '40%' },
                    },
                    {
                      name: 'buttonLink',
                      type: 'text',
                      validate: validateBannerLink,
                      admin: { width: '60%' },
                    },
                  ],
                },
              ],
            },
            {
              name: 'yardSupportCta',
              type: 'group',
              label: 'Yard Support CTA Banner',
              fields: [
                {
                  type: 'row',
                  fields: [
                    {
                      name: 'chip',
                      type: 'text',
                      maxLength: 40,
                      admin: { width: '35%' },
                    },
                    {
                      name: 'heading',
                      type: 'text',
                      maxLength: 100,
                      admin: { width: '65%' },
                    },
                  ],
                },
                {
                  name: 'subtitle',
                  type: 'text',
                  maxLength: 180,
                },
              ],
            },
            {
              name: 'visitYardsBanner',
              type: 'group',
              label: 'Visit Our Yards Banner',
              fields: [
                {
                  name: 'image',
                  type: 'upload',
                  relationTo: 'media',
                  validate: validateHeroImage,
                  admin: {
                    description:
                      'Landscape banner: min 1200×500 px, recommended 1280×720 px, max 2 MB.',
                  },
                },
                {
                  type: 'row',
                  fields: [
                    {
                      name: 'locationLabel',
                      type: 'text',
                      maxLength: 80,
                      admin: {
                        width: '40%',
                        description: 'Defaults to yard names from Site Settings if blank',
                      },
                    },
                    {
                      name: 'heading',
                      type: 'text',
                      maxLength: 100,
                      admin: { width: '60%' },
                    },
                  ],
                },
                {
                  name: 'subtitle',
                  type: 'textarea',
                  maxLength: 220,
                },
              ],
            },
          ],
        },
        {
          label: 'Why SSE & Brands',
          description:
            'Manage the Why SSE Hardware? section cards and Authorized Brands heading. Brand logos themselves are managed in Catalogue → Brands.',
          fields: [
            {
              name: 'whySse',
              type: 'group',
              label: 'Why SSE Hardware?',
              fields: [
                {
                  type: 'row',
                  fields: [
                    {
                      name: 'chip',
                      type: 'text',
                      maxLength: 50,
                      admin: { width: '40%' },
                    },
                    {
                      name: 'heading',
                      type: 'text',
                      maxLength: 80,
                      admin: { width: '60%' },
                    },
                  ],
                },
                {
                  name: 'subtitle',
                  type: 'text',
                  maxLength: 200,
                },
                {
                  name: 'items',
                  type: 'array',
                  label: 'Feature Cards (max 4)',
                  maxRows: 4,
                  admin: {
                    initCollapsed: true,
                    components: {
                      RowLabel: './components/admin/AdminRowLabels#WhyItemRowLabel',
                    },
                  },
                  fields: [
                    {
                      type: 'row',
                      fields: [
                        {
                          name: 'title',
                          type: 'text',
                          required: true,
                          maxLength: 60,
                          admin: { width: '55%' },
                        },
                        {
                          name: 'icon',
                          type: 'select',
                          defaultValue: 'verified',
                          options: WHY_ICON_OPTIONS,
                          admin: { width: '45%' },
                        },
                      ],
                    },
                    {
                      name: 'description',
                      type: 'textarea',
                      required: true,
                      maxLength: 180,
                    },
                  ],
                },
              ],
            },
            {
              name: 'authorizedBrands',
              type: 'group',
              label: 'Authorized Brands Section',
              admin: {
                description:
                  'Brand cards and logos come from Catalogue → Brands (where "Show in Authorized Brands" is checked).',
              },
              fields: [
                {
                  type: 'row',
                  fields: [
                    {
                      name: 'heading',
                      type: 'text',
                      maxLength: 80,
                      admin: { width: '45%' },
                    },
                    {
                      name: 'subtitle',
                      type: 'text',
                      maxLength: 120,
                      admin: { width: '55%' },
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
