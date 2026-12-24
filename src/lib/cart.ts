export const CART_STORAGE_KEY = 'sse_enquiry_cart_v1'
export const MAX_CART_QTY = 10000

export type CartItem = {
  productId: number
  slug: string
  name: string
  size: string
  unit: string
  rate: number | null
  callForRate: boolean
  qty: number
  imageUrl?: string | null
}

/** A size can be enquired for only when both the product and that size are in stock. */
export function isSizeAvailable(
  productInStock: boolean | null | undefined,
  sizeInStock: boolean | null | undefined,
): boolean {
  return productInStock !== false && sizeInStock !== false
}

export function normalizeQty(raw: number): number {
  if (!Number.isFinite(raw)) return 1
  const whole = Math.floor(raw)
  if (whole < 1) return 1
  if (whole > MAX_CART_QTY) return MAX_CART_QTY
  return whole
}

/** Adds an item or increments quantity if same productId + size already exists. */
export function upsertCartItem(
  items: CartItem[],
  incoming: Omit<CartItem, 'qty'> & { qty?: number },
): CartItem[] {
  const qty = normalizeQty(incoming.qty ?? 1)
  const idx = items.findIndex(
    (item) => item.productId === incoming.productId && item.size === incoming.size,
  )
  if (idx === -1) {
    return [...items, { ...incoming, qty }]
  }
  return items.map((item, i) =>
    i === idx ? { ...item, ...incoming, qty: normalizeQty(item.qty + qty) } : item,
  )
}

/** Updates an item's qty. Rejects (keeps unchanged) values below 1. */
export function setCartItemQty(
  items: CartItem[],
  productId: number,
  size: string,
  qty: number,
): { items: CartItem[]; error?: string } {
  if (!Number.isFinite(qty) || Math.floor(qty) < 1) {
    return { items, error: 'Quantity must be at least 1.' }
  }
  const safeQty = normalizeQty(qty)
  return {
    items: items.map((item) =>
      item.productId === productId && item.size === size ? { ...item, qty: safeQty } : item,
    ),
  }
}

export function removeCartItem(items: CartItem[], productId: number, size: string): CartItem[] {
  return items.filter((item) => !(item.productId === productId && item.size === size))
}

export function parseStoredCart(raw: string | null): CartItem[] {
  if (!raw) return []
  try {
    const parsed = JSON.parse(raw)
    if (!Array.isArray(parsed)) return []
    return parsed
      .filter(
        (x): x is Record<string, unknown> =>
          typeof x === 'object' &&
          x !== null &&
          typeof x.productId === 'number' &&
          Number.isInteger(x.productId) &&
          typeof x.name === 'string' &&
          typeof x.size === 'string',
      )
      .map((x) => ({
        productId: x.productId as number,
        slug: typeof x.slug === 'string' ? x.slug : '',
        name: x.name as string,
        size: x.size as string,
        unit: typeof x.unit === 'string' ? x.unit : 'per piece',
        rate: typeof x.rate === 'number' ? x.rate : null,
        callForRate: Boolean(x.callForRate),
        qty: normalizeQty(typeof x.qty === 'number' ? x.qty : 1),
      }))
  } catch {
    return []
  }
}

export function readCartFromStorage(): CartItem[] {
  if (typeof window === 'undefined') return []
  return parseStoredCart(window.localStorage.getItem(CART_STORAGE_KEY))
}

export function writeCartToStorage(items: CartItem[]): void {
  if (typeof window === 'undefined') return
  window.localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(items))
}

export function clearCartStorage(): void {
  if (typeof window === 'undefined') return
  window.localStorage.removeItem(CART_STORAGE_KEY)
}
