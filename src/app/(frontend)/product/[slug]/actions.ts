'use server'

import { getCurrentCustomerId } from '@/lib/current-customer'
import { submitEnquiry, type EnquirySubmitResult } from '@/lib/enquiry-server'
import { getRequestClientIp } from '@/lib/request-ip'

export async function submitQuickEnquiryAction(input: {
  productId: number
  size?: string
  qty?: number
  items?: { size: string; qty: number }[]
  name: string
  mobile: string
  place: string
  note: string
  website?: string
}): Promise<EnquirySubmitResult> {
  const [ip, customerId] = await Promise.all([getRequestClientIp(), getCurrentCustomerId()])
  const items =
    input.items && input.items.length > 0
      ? input.items.map((row) => ({ productId: input.productId, size: row.size, qty: row.qty }))
      : input.size
        ? [{ productId: input.productId, size: input.size, qty: input.qty ?? 1 }]
        : []

  return submitEnquiry(
    {
      name: input.name,
      mobile: input.mobile,
      place: input.place,
      note: input.note,
      website: input.website,
      source: 'product_page',
      items,
    },
    { ip, customerId },
  )
}
