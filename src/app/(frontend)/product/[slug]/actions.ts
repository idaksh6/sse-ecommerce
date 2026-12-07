'use server'

import { submitEnquiry, type EnquirySubmitResult } from '@/lib/enquiry-server'
import { getRequestClientIp } from '@/lib/request-ip'

export async function submitQuickEnquiryAction(input: {
  productId: number
  size: string
  qty: number
  name: string
  mobile: string
  place: string
  note: string
  website?: string
}): Promise<EnquirySubmitResult> {
  const ip = await getRequestClientIp()
  return submitEnquiry(
    {
      name: input.name,
      mobile: input.mobile,
      place: input.place,
      note: input.note,
      website: input.website,
      source: 'product_page',
      items: [{ productId: input.productId, size: input.size, qty: input.qty }],
    },
    { ip },
  )
}
