import { getPayload } from 'payload'

import config from '@/payload.config'
import { isSizeAvailable } from './cart'
import { sendEnquiryNotification } from './enquiry-email'
import { enquiryInputSchema } from './enquiry-schema'
import { checkEnquiryRateLimit, recordEnquiryRateLimit } from './rate-limit'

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

export type SubmitEnquiryOptions = {
  ip?: string | null
  customerId?: number | null
}

/** Validates enquiry input, checks honeypot & Postgres rate limits, re-verifies products, and saves. */
export async function submitEnquiry(
  rawInput: unknown,
  options?: SubmitEnquiryOptions,
): Promise<EnquirySubmitResult> {
  // Silent honeypot drop for bots filling the hidden website field
  if (
    typeof rawInput === 'object' &&
    rawInput !== null &&
    'website' in rawInput &&
    typeof (rawInput as { website?: unknown }).website === 'string' &&
    (rawInput as { website: string }).website.trim().length > 0
  ) {
    return {
      ok: true,
      enquiryId: 0,
      referenceCode: 'SSE-RECEIVED',
    }
  }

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

    if (!isSizeAvailable(product.inStock, matchedSize.inStock)) {
      const message = `${product.name} (${matchedSize.size}) is out of stock. Please remove it or choose another size.`
      return { ok: false, fieldErrors: { items: message }, formError: message }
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

  const rateLimit = await checkEnquiryRateLimit(payload, {
    mobile: data.mobile,
    ip: options?.ip,
  })
  if (!rateLimit.allowed) {
    return {
      ok: false,
      fieldErrors: {},
      formError: rateLimit.message,
    }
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
      customer: options?.customerId ?? undefined,
      items: verifiedItems,
    },
    overrideAccess: true,
  })

  await recordEnquiryRateLimit(payload, {
    mobile: data.mobile,
    ip: options?.ip,
  })

  try {
    await sendEnquiryNotification(payload, created)
  } catch (err) {
    console.error('[enquiry-email] Failed to send enquiry alert:', err)
  }

  return {
    ok: true,
    enquiryId: created.id,
    referenceCode: created.referenceCode ?? `SSE-${created.id}`,
  }
}
