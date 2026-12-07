import { z } from 'zod'

import { isValidIndianMobile, normalizeIndianMobile } from './mobile'

export const enquiryItemSchema = z.object({
  productId: z.number().int().positive('Invalid product selection.'),
  size: z.string().trim().min(1, 'Size is required.'),
  qty: z
    .number()
    .int('Quantity must be a whole number.')
    .min(1, 'Quantity must be at least 1.')
    .max(10000, 'Quantity cannot exceed 10,000.'),
})

export const enquiryInputSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, 'Name must be at least 2 characters.')
    .max(60, 'Name must be 60 characters or fewer.'),
  mobile: z
    .string()
    .trim()
    .transform(normalizeIndianMobile)
    .refine(isValidIndianMobile, 'Enter a valid 10-digit Indian mobile number starting with 6–9.'),
  place: z
    .string()
    .trim()
    .min(2, 'Place / town is required.')
    .max(100, 'Place must be 100 characters or fewer.'),
  note: z
    .string()
    .trim()
    .max(500, 'Note must be 500 characters or fewer.')
    .optional()
    .default(''),
  items: z
    .array(enquiryItemSchema)
    .min(1, 'Please add at least one product to your enquiry.')
    .max(50, 'Enquiry cannot contain more than 50 items.'),
  source: z.enum(['cart', 'quick_form', 'product_page']).optional().default('cart'),
  website: z.string().optional().default(''),
})

export type EnquiryInput = z.infer<typeof enquiryInputSchema>
