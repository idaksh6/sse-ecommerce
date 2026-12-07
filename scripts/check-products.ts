import { getPayload } from 'payload'
import config from '../src/payload.config'

const ok = (label: string, pass: boolean) => {
  console.log(`${pass ? 'PASS' : 'FAIL'}  ${label}`)
  if (!pass) process.exitCode = 1
}

const run = async () => {
  const payload = await getPayload({ config })
  const suffix = Date.now()
  const createdProductIds: number[] = []
  let catId: number | null = null
  let brandId: number | null = null

  try {
    const cat = await payload.create({
      collection: 'categories',
      data: { name: `Test Borewell ${suffix}` } as never,
      overrideAccess: true,
    })
    catId = cat.id

    const brand = await payload.create({
      collection: 'brands',
      data: { name: `Test Brand ${suffix}` } as never,
      overrideAccess: true,
    })
    brandId = brand.id

    // Logged-out cannot create product
    let publicCreateBlocked = false
    try {
      await payload.create({
        collection: 'products',
        data: {
          name: `Unauth Product ${suffix}`,
          category: catId,
          sizes: [{ size: '4 inch', rate: 100, unit: 'per metre' }],
        } as never,
        overrideAccess: false,
      })
    } catch {
      publicCreateBlocked = true
    }
    ok('logged-out user cannot create product', publicCreateBlocked)

    // Product with 3 sizes saves
    const p1 = await payload.create({
      collection: 'products',
      data: {
        name: `MS Casing Pipe ${suffix}`,
        category: catId,
        brand: brandId,
        shortSpec: 'Heavy duty IS 4270 MS casing pipe',
        callForRate: false,
        inStock: true,
        featured: true,
        tags: ['borewell', 'ms'],
        sizes: [
          { size: '5 inch', classOrThickness: '4.5 mm', rate: 720, unit: 'per metre' },
          { size: '6 inch', classOrThickness: '5.0 mm', rate: 950, unit: 'per metre' },
          { size: '7 inch', classOrThickness: '5.4 mm', rate: 1200, unit: 'per length' },
        ],
      } as never,
      overrideAccess: true,
    })
    createdProductIds.push(p1.id)
    ok('product with 3 sizes saves and auto-slugs', p1.sizes?.length === 3 && p1.slug === `ms-casing-pipe-${suffix}`)

    // Missing rate with callForRate=false is rejected with clear error
    let missingRateError = ''
    try {
      const bad = await payload.create({
        collection: 'products',
        data: {
          name: `Missing Rate ${suffix}`,
          category: catId,
          callForRate: false,
          sizes: [{ size: '4 inch', unit: 'per piece' }],
        } as never,
        overrideAccess: true,
      })
      createdProductIds.push(bad.id)
    } catch (err) {
      missingRateError = err instanceof Error ? err.message : String(err)
    }
    ok('missing rate without callForRate fails clearly', /rate/i.test(missingRateError))

    // Negative rate is rejected
    let negativeRateBlocked = false
    try {
      const neg = await payload.create({
        collection: 'products',
        data: {
          name: `Negative Rate ${suffix}`,
          category: catId,
          callForRate: false,
          sizes: [{ size: '4 inch', rate: -10, unit: 'per piece' }],
        } as never,
        overrideAccess: true,
      })
      createdProductIds.push(neg.id)
    } catch {
      negativeRateBlocked = true
    }
    ok('negative rate is rejected', negativeRateBlocked)

    // Missing rate with callForRate=true succeeds
    const callProd = await payload.create({
      collection: 'products',
      data: {
        name: `GI Collar ${suffix}`,
        category: catId,
        callForRate: true,
        sizes: [{ size: '6 inch', classOrThickness: 'Heavy', unit: 'per piece' }],
      } as never,
      overrideAccess: true,
    })
    createdProductIds.push(callProd.id)
    ok('missing rate with callForRate=true succeeds', Boolean(callProd.id))

    // Switching callForRate=true -> false on rateless product is rejected
    let toggleBlocked = false
    try {
      await payload.update({
        collection: 'products',
        id: callProd.id,
        data: { callForRate: false },
        overrideAccess: true,
      })
    } catch {
      toggleBlocked = true
    }
    ok('toggling callForRate off without rates is rejected', toggleBlocked)
  } finally {
    for (const id of createdProductIds) {
      await payload.delete({ collection: 'products', id, overrideAccess: true }).catch(() => {})
    }
    if (catId) await payload.delete({ collection: 'categories', id: catId, overrideAccess: true }).catch(() => {})
    if (brandId) await payload.delete({ collection: 'brands', id: brandId, overrideAccess: true }).catch(() => {})
    console.log('cleanup: test products, category, and brand deleted')
  }

  process.exit(process.exitCode ?? 0)
}

run().catch((e) => {
  console.error(e)
  process.exit(1)
})
