import type { GlobalConfig } from 'payload'

import { isAdmin } from '../access'

export const SiteSettings: GlobalConfig = {
  slug: 'site-settings',
  label: 'Site Settings',
  admin: {
    group: 'Settings & Access',
    hideAPIURL: true,
    description: 'Company info, GST number, top strip message, enquiry alert email, and yards.',
  },
  access: {
    read: isAdmin,
    update: isAdmin,
  },
  fields: [
    {
      type: 'row',
      fields: [
        {
          name: 'companyName',
          type: 'text',
          defaultValue: 'Sri Siddalingeshwara Enterprises',
          admin: {
            width: '60%',
            description: 'Legal/company name shown in footer and structured data.',
          },
        },
        {
          name: 'gstNumber',
          type: 'text',
          label: 'GST Number',
          admin: {
            width: '40%',
            placeholder: 'e.g. 29ABCDE1234F1Z5',
          },
        },
      ],
    },
    {
      type: 'row',
      fields: [
        {
          name: 'topStripMessage',
          type: 'text',
          label: 'Top Strip Message',
          admin: {
            width: '60%',
            description: 'Short announcement shown in the top header strip.',
          },
        },
        {
          name: 'enquiryEmail',
          type: 'email',
          label: 'Enquiry Alert Email',
          admin: {
            width: '40%',
            description: 'Receives email alerts for every customer enquiry.',
          },
        },
      ],
    },
    {
      name: 'showPriceTag',
      type: 'checkbox',
      label: 'Show Price Tags on Storefront',
      defaultValue: true,
      admin: {
        description:
          'When enabled (default), product rates and price tags are shown across cards, product pages, and enquiry forms. Uncheck to hide all prices and show "Enquire for rate" instead.',
      },
    },
    {
      name: 'yards',
      type: 'array',
      labels: {
        singular: 'Yard',
        plural: 'Yards',
      },
      admin: {
        initCollapsed: true,
        description: 'Add your yards/branches shown in the footer and thank-you page.',
        components: {
          RowLabel: './components/admin/AdminRowLabels#YardRowLabel',
        },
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
                width: '50%',
                description: 'e.g. Head Office — K.R. Nagar, Mysore Branch',
              },
            },
            {
              name: 'timings',
              type: 'text',
              admin: {
                width: '50%',
                description: 'e.g. Mon–Sat · 9:00 AM – 7:00 PM',
              },
            },
          ],
        },
        {
          type: 'row',
          fields: [
            {
              name: 'phone',
              type: 'text',
              required: true,
              admin: {
                width: '50%',
                placeholder: 'e.g. 9449775846',
              },
            },
            {
              name: 'whatsapp',
              type: 'text',
              label: 'WhatsApp Number',
              admin: {
                width: '50%',
                placeholder: 'e.g. 9449775846',
              },
            },
          ],
        },
        {
          name: 'address',
          type: 'textarea',
          required: true,
        },
        {
          name: 'mapLink',
          type: 'text',
          label: 'Google Maps Link',
          admin: {
            placeholder: 'https://maps.google.com/...',
          },
          validate: (value: string | null | undefined) => {
            if (!value || !value.trim()) return true
            return /^https?:\/\/.+/i.test(value.trim())
              ? true
              : 'Map link must start with http:// or https://.'
          },
        },
      ],
    },
  ],
}
