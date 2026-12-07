import type { GlobalConfig } from 'payload'

import { isAdmin } from '../access'

export const SiteSettings: GlobalConfig = {
  slug: 'site-settings',
  label: 'Site Settings',
  access: {
    read: isAdmin,
    update: isAdmin,
  },
  fields: [
    {
      name: 'companyName',
      type: 'text',
      defaultValue: 'Sri Siddalingeshwara Enterprises',
      admin: {
        description: 'Legal/company name shown in footer and structured data.',
      },
    },
    {
      name: 'gstNumber',
      type: 'text',
      label: 'GST Number',
    },
    {
      name: 'topStripMessage',
      type: 'text',
      label: 'Top Strip Message',
      admin: {
        description: 'Short announcement shown in the top header strip.',
      },
    },
    {
      name: 'enquiryEmail',
      type: 'email',
      label: 'Enquiry Alert Email',
      admin: {
        description: 'Receives email alerts for every customer enquiry.',
      },
    },
    {
      name: 'yards',
      type: 'array',
      fields: [
        {
          name: 'name',
          type: 'text',
          required: true,
          admin: {
            description: 'e.g. KR Nagar Yard, Mysore Yard',
          },
        },
        {
          name: 'address',
          type: 'textarea',
          required: true,
        },
        {
          name: 'phone',
          type: 'text',
          required: true,
        },
        {
          name: 'whatsapp',
          type: 'text',
          label: 'WhatsApp Number',
        },
        {
          name: 'timings',
          type: 'text',
          admin: {
            description: 'e.g. Mon–Sat 9:00 AM – 7:00 PM',
          },
        },
        {
          name: 'mapLink',
          type: 'text',
          label: 'Google Maps Link',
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
