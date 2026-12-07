import { getPayload } from 'payload'

import config from '@/payload.config'
import { enquiryInputSchema } from './enquiry-schema'

export type EnquirySubmitResult =
  | {
      ok: true
      enquiryId: number
      referenceCode: string
    }
  | {
      ok: false
      fieldErrors: Record<string, string>
      formError: string
    }

/** Validates enquiry input and re-verifies every product & size on the server before saving. */
export async function submitEnquiry(rawInput: unknown): Promise<EnquirySubmitResult> {
  const parsed = enquiryInputSchema.safeParse(rawInput)
  if (!parsed.success) {
    const fieldErrors: Record<string, string> = {}
    for (const issue of parsed.error.issues) {
      const key = String(issue.path[0] ?? 'form')
      if (!fieldErrors[key]) {
        fieldErrors[key] = issue.message
      }
    }
    return {
      ok: false,
      fieldErrors,
      formError: Object.values(fieldErrors)[0] || 'Please fix the highlighted fields.',
    }
  }

  const data = parsed.data
  const uniqueIds = [...new Set(data.items.map((item) => item.productId))]
  const payload = await getPayload({ config })

  const res = await payload.find({
    collection: 'products',
    where: { id: { in: uniqueIds } },
    limit: uniqueIds.length,
    depth: 0,
    overrideAccess: false,
  })

  const productById = new Map(res.docs.map((p) => [p.id, p]))
  const verifiedItems: {
    product: number
    productName: string
    size: string
    qty: number
    unit: string
    rate?: number | null
  }[] = []

  for (const item of data.items) {
    const product = productById.get(item.productId)
    if (!product) {
      return {
        ok: false,
        fieldErrors: { items: 'One or more products are invalid or no longer available.' },
        formError: 'One or more products are invalid or no longer available.',
      }
    }

    const matchedSize = product.sizes?.find((s) => s.size === item.size)
    if (!matchedSize) {
      return {
        ok: false,
        fieldErrors: { items: `Selected size "${item.size}" for ${product.name} is invalid.` },
        formError: `Selected size "${item.size}" for ${product.name} is no longer available.`,
      }
    }

    verifiedItems.push({
      product: product.id,
      productName: product.name,
      size: matchedSize.size,
      qty: item.qty,
      unit: matchedSize.unit,
      rate: product.callForRate ? null : (matchedSize.rate ?? null),
    })
  }

  const created = await payload.create({
    collection: 'enquiries',
    data: {
      name: data.name,
      mobile: data.mobile,
      place: data.place,
      note: data.note || undefined,
      source: data.source,
      status: 'new',
      items: verifiedItems,
    },
    overrideAccess: true,
  })

  return {
    ok: true,
    enquiryId: created.id,
    referenceCode: created.referenceCode ?? `SSE-${created.id}`,
  }
}
