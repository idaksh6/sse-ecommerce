import { getPayload } from 'payload'

import config from '@/payload.config'
import { isSizeAvailable, normalizeQty, type CartItem } from './cart'

export type CartValidationResult = {
  items: CartItem[]
  removedNotices: string[]
}

/** Validates stored cart items against live published products in Payload. */
export async function validateCartItems(items: CartItem[]): Promise<CartValidationResult> {
  if (items.length === 0) {
    return { items: [], removedNotices: [] }
  }

  const uniqueIds = [...new Set(items.map((i) => i.productId).filter((id) => Number.isInteger(id)))]
  if (uniqueIds.length === 0) {
    return {
      items: [],
      removedNotices: items.map((i) => `"${i.name}" is no longer available and was removed from your cart.`),
    }
  }

  const payload = await getPayload({ config })
  const res = await payload.find({
    collection: 'products',
    where: { id: { in: uniqueIds } },
    limit: uniqueIds.length,
    depth: 1,
    overrideAccess: false,
  })

  const byId = new Map(res.docs.map((p) => [p.id, p]))
  const validItems: CartItem[] = []
  const removedNotices: string[] = []

  for (const item of items) {
    const product = byId.get(item.productId)
    if (!product) {
      removedNotices.push(`"${item.name}" is no longer available and was removed from your cart.`)
      continue
    }

    const matchedSize = product.sizes?.find((s) => s.size === item.size)
    if (!matchedSize) {
      removedNotices.push(
        `"${product.name}" (${item.size}) is no longer available and was removed from your cart.`,
      )
      continue
    }

    if (!isSizeAvailable(product.inStock, matchedSize.inStock)) {
      removedNotices.push(
        `"${product.name}" (${item.size}) is out of stock and was removed from your cart.`,
      )
      continue
    }

    const firstImage =
      Array.isArray(product.images) &&
      product.images[0] &&
      typeof product.images[0] === 'object'
        ? product.images[0]
        : null
    const imageUrl = firstImage?.sizes?.card?.url || firstImage?.url || item.imageUrl || null

    validItems.push({
      productId: product.id,
      slug: product.slug,
      name: product.name,
      size: matchedSize.size,
      unit: matchedSize.unit,
      rate: product.callForRate ? null : (matchedSize.rate ?? null),
      callForRate: Boolean(product.callForRate),
      imageUrl,
      qty: normalizeQty(item.qty),
    })
  }

  return { items: validItems, removedNotices }
}
