import { getPayload } from 'payload'

import config from '../src/payload.config'
import {
  parseStoredCart,
  removeCartItem,
  setCartItemQty,
  upsertCartItem,
} from '../src/lib/cart'
import { validateCartItems } from '../src/lib/cart-server'

const ok = (label: string, pass: boolean) => {
  console.log(`${pass ? 'PASS' : 'FAIL'}  ${label}`)
  if (!pass) process.exitCode = 1
}

const run = async () => {
  // Pure cart state & localStorage serialization checks
  let items = upsertCartItem([], {
    productId: 10,
    slug: 'pipe-a',
    name: 'Pipe A',
    size: '6 inch',
    unit: 'per metre',
    rate: 800,
    callForRate: false,
    qty: 2,
  })
  items = upsertCartItem(items, {
    productId: 10,
    slug: 'pipe-a',
    name: 'Pipe A',
    size: '6 inch',
    unit: 'per metre',
    rate: 800,
    callForRate: false,
    qty: 3,
  })
  ok('adding same product+size increments qty', items.length === 1 && items[0].qty === 5)

  const badQty = setCartItemQty(items, 10, '6 inch', 0)
  ok('qty below 1 is not allowed', Boolean(badQty.error) && badQty.items[0].qty === 5)

  const goodQty = setCartItemQty(items, 10, '6 inch', 4)
  ok('valid qty update succeeds', !goodQty.error && goodQty.items[0].qty === 4)

  const reloaded = parseStoredCart(JSON.stringify(goodQty.items))
  ok('serialized cart survives reload', reloaded.length === 1 && reloaded[0].qty === 4)

  const afterRemove = removeCartItem(reloaded, 10, '6 inch')
  ok('removeCartItem removes matching item', afterRemove.length === 0)

  // Live DB validation: deleted / draft / missing-size products are dropped with notices
  const payload = await getPayload({ config })
  const suffix = Date.now()
  let catId: number | null = null
  const prodIds: number[] = []

  try {
    const cat = await payload.create({
      collection: 'categories',
      data: { name: `CartCat ${suffix}` } as never,
      overrideAccess: true,
    })
    catId = cat.id

    const pubProd = await payload.create({
      collection: 'products',
      data: {
        name: `Live Pipe ${suffix}`,
        category: cat.id,
        _status: 'published',
        callForRate: false,
        sizes: [{ size: '6 inch', rate: 950, unit: 'per metre' }],
      } as never,
      overrideAccess: true,
    })
    prodIds.push(pubProd.id)

    const draftProd = await payload.create({
      collection: 'products',
      data: {
        name: `Draft Pipe ${suffix}`,
        category: cat.id,
        _status: 'draft',
        callForRate: false,
        sizes: [{ size: '4 inch', rate: 500, unit: 'per metre' }],
      } as never,
      overrideAccess: true,
    })
    prodIds.push(draftProd.id)

    const validation = await validateCartItems([
      {
        productId: pubProd.id,
        slug: pubProd.slug,
        name: 'Stale Name',
        size: '6 inch',
        unit: 'per metre',
        rate: 100,
        callForRate: false,
        qty: 2,
      },
      {
        productId: pubProd.id,
        slug: pubProd.slug,
        name: pubProd.name,
        size: '12 inch',
        unit: 'per metre',
        rate: 1200,
        callForRate: false,
        qty: 1,
      },
      {
        productId: draftProd.id,
        slug: draftProd.slug,
        name: draftProd.name,
        size: '4 inch',
        unit: 'per metre',
        rate: 500,
        callForRate: false,
        qty: 1,
      },
      {
        productId: 99999999,
        slug: 'deleted-pipe',
        name: 'Deleted Pipe',
        size: '5 inch',
        unit: 'per piece',
        rate: 200,
        callForRate: false,
        qty: 1,
      },
    ])

    ok(
      'validateCartItems keeps valid published item and refreshes live rate',
      validation.items.length === 1 &&
        validation.items[0].productId === pubProd.id &&
        validation.items[0].rate === 950 &&
        validation.items[0].name === pubProd.name,
    )
    ok(
      'deleted, draft, and removed-size items are dropped with clear notices',
      validation.removedNotices.length === 3 &&
        validation.removedNotices.some((n) => n.includes('Deleted Pipe')) &&
        validation.removedNotices.some((n) => n.includes(draftProd.name)) &&
        validation.removedNotices.some((n) => n.includes('12 inch')),
    )
  } finally {
    for (const id of prodIds) {
      await payload.delete({ collection: 'products', id, overrideAccess: true }).catch(() => {})
    }
    if (catId) await payload.delete({ collection: 'categories', id: catId, overrideAccess: true }).catch(() => {})
    console.log('cleanup: test cart data deleted')
  }

  process.exit(process.exitCode ?? 0)
}

run().catch((e) => {
  console.error(e)
  process.exit(1)
})
