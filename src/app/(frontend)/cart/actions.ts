'use server'

import type { CartItem } from '@/lib/cart'
import { validateCartItems, type CartValidationResult } from '@/lib/cart-server'
import { getCurrentCustomerId } from '@/lib/current-customer'
import { submitEnquiry, type EnquirySubmitResult } from '@/lib/enquiry-server'
import { getRequestClientIp } from '@/lib/request-ip'

export async function validateCartAction(items: CartItem[]): Promise<CartValidationResult> {
  return validateCartItems(items)
}

export async function submitCartEnquiryAction(input: {
  name: string
  mobile: string
  place: string
  note: string
  website?: string
  items: { productId: number; size: string; qty: number }[]
}): Promise<EnquirySubmitResult> {
  const [ip, customerId] = await Promise.all([getRequestClientIp(), getCurrentCustomerId()])
  return submitEnquiry(
    {
      ...input,
      source: 'cart',
    },
    { ip, customerId },
  )
}
