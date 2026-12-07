import { renderToStaticMarkup } from 'react-dom/server'
import { getPayload } from 'payload'

import config from '../src/payload.config'
import CategoriesPage from '../src/app/(frontend)/categories/page'
import CategoryPage from '../src/app/(frontend)/category/[slug]/page'
import ProductPage from '../src/app/(frontend)/product/[slug]/page'
import SearchPage from '../src/app/(frontend)/search/page'

const ok = (label: string, pass: boolean) => {
  console.log(`${pass ? 'PASS' : 'FAIL'}  ${label}`)
  if (!pass) process.exitCode = 1
}

const isNotFoundError = (err: unknown): boolean =>
  typeof err === 'object' &&
  err !== null &&
  'digest' in err &&
  String((err as { digest?: string }).digest).includes('NEXT_HTTP_ERROR_FALLBACK;404')

const run = async () => {
  const payload = await getPayload({ config })
  const suffix = Date.now()
  let catId: number | null = null
  let brandAId: number | null = null
  let brandBId: number | null = null
  const prodIds: number[] = []

  try {
    const cat = await payload.create({
      collection: 'categories',
      data: { name: `PageCat ${suffix}` } as never,
      overrideAccess: true,
    })
    catId = cat.id

    const brandA = await payload.create({
      collection: 'brands',
      data: { name: `PageBrandA ${suffix}` } as never,
      overrideAccess: true,
    })
    brandAId = brandA.id

    const brandB = await payload.create({
      collection: 'brands',
      data: { name: `PageBrandB ${suffix}` } as never,
      overrideAccess: true,
    })
    brandBId = brandB.id

    const p1 = await payload.create({
      collection: 'products',
      data: {
        name: `PagePipeA ${suffix}`,
        category: cat.id,
        brand: brandA.id,
        shortSpec: 'Spec A',
        _status: 'published',
        callForRate: false,
        sizes: [{ size: '6 inch', rate: 800, unit: 'per metre' }],
      } as never,
      overrideAccess: true,
    })
    prodIds.push(p1.id)

    const p2 = await payload.create({
      collection: 'products',
      data: {
        name: `PagePipeB ${suffix}`,
        category: cat.id,
        brand: brandB.id,
        shortSpec: 'Spec B',
        _status: 'published',
        callForRate: true,
        sizes: [{ size: '8 inch', unit: 'per piece' }],
      } as never,
      overrideAccess: true,
    })
    prodIds.push(p2.id)

    // /categories
    const catsHtml = renderToStaticMarkup(await CategoriesPage())
    ok('/categories renders category link', catsHtml.includes(cat.name) && catsHtml.includes(`/category/${cat.slug}`))

    // /category/[slug] unfiltered vs filtered
    const catAllHtml = renderToStaticMarkup(
      await CategoryPage({ params: Promise.resolve({ slug: cat.slug }), searchParams: Promise.resolve({}) }),
    )
    ok('/category/[slug] renders both products', catAllHtml.includes(p1.name) && catAllHtml.includes(p2.name))

    const catFilteredHtml = renderToStaticMarkup(
      await CategoryPage({
        params: Promise.resolve({ slug: cat.slug }),
        searchParams: Promise.resolve({ brand: brandA.slug, size: '6 inch' }),
      }),
    )
    ok(
      '/category/[slug]?brand=...&size=... filters products',
      catFilteredHtml.includes(p1.name) && !catFilteredHtml.includes(p2.name),
    )

    // Unknown category slug triggers 404
    let cat404 = false
    try {
      await CategoryPage({
        params: Promise.resolve({ slug: `missing-cat-${suffix}` }),
        searchParams: Promise.resolve({}),
      })
    } catch (err) {
      cat404 = isNotFoundError(err)
    }
    ok('unknown category slug triggers 404', cat404)

    // /product/[slug]
    const prodHtml = renderToStaticMarkup(
      await ProductPage({ params: Promise.resolve({ slug: p2.slug }) }),
    )
    ok(
      '/product/[slug] renders product sizes and Call for rate',
      prodHtml.includes(p2.name) && prodHtml.includes('8 inch') && prodHtml.includes('Call for rate'),
    )

    // Unknown product slug triggers 404
    let prod404 = false
    try {
      await ProductPage({ params: Promise.resolve({ slug: `missing-prod-${suffix}` }) })
    } catch (err) {
      prod404 = isNotFoundError(err)
    }
    ok('unknown product slug triggers 404', prod404)

    // /search?q=
    const searchHtml = renderToStaticMarkup(
      await SearchPage({ searchParams: Promise.resolve({ q: `PagePipeB ${suffix}` }) }),
    )
    ok('/search?q= filters matching product', searchHtml.includes(p2.name) && !searchHtml.includes(p1.name))
  } finally {
    for (const id of prodIds) {
      await payload.delete({ collection: 'products', id, overrideAccess: true }).catch(() => {})
    }
    if (catId) await payload.delete({ collection: 'categories', id: catId, overrideAccess: true }).catch(() => {})
    if (brandAId) await payload.delete({ collection: 'brands', id: brandAId, overrideAccess: true }).catch(() => {})
    if (brandBId) await payload.delete({ collection: 'brands', id: brandBId, overrideAccess: true }).catch(() => {})
    console.log('cleanup: test page data deleted')
  }

  process.exit(process.exitCode ?? 0)
}

run().catch((e) => {
  console.error(e)
  process.exit(1)
})
