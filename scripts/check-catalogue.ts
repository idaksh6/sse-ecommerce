import { getPayload } from 'payload'

import config from '../src/payload.config'
import {
  getCategoryBySlug,
  getProductBySlug,
  getPublicSiteSettings,
  listBrands,
  listCategories,
  queryProducts,
} from '../src/lib/catalogue'

const ok = (label: string, pass: boolean) => {
  console.log(`${pass ? 'PASS' : 'FAIL'}  ${label}`)
  if (!pass) process.exitCode = 1
}

const run = async () => {
  const payload = await getPayload({ config })
  const suffix = Date.now()
  const catIds: number[] = []
  const brandIds: number[] = []
  const prodIds: number[] = []

  try {
    const parentCat = await payload.create({
      collection: 'categories',
      data: { name: `Pipes ${suffix}`, sortOrder: 1 } as never,
      overrideAccess: true,
    })
    catIds.push(parentCat.id)

    const childCat = await payload.create({
      collection: 'categories',
      data: { name: `Slotted Screens ${suffix}`, parent: parentCat.id, sortOrder: 2 } as never,
      overrideAccess: true,
    })
    catIds.push(childCat.id)

    const brandA = await payload.create({
      collection: 'brands',
      data: { name: `AlphaSteel ${suffix}`, showInAuthorizedBrands: true } as never,
      overrideAccess: true,
    })
    brandIds.push(brandA.id)

    const brandB = await payload.create({
      collection: 'brands',
      data: { name: `BetaPVC ${suffix}`, showInAuthorizedBrands: false } as never,
      overrideAccess: true,
    })
    brandIds.push(brandB.id)

    const pAlpha = await payload.create({
      collection: 'products',
      data: {
        name: `Alpha MS Casing ${suffix}`,
        category: parentCat.id,
        brand: brandA.id,
        shortSpec: 'IS 4270 heavy borewell pipe',
        _status: 'published',
        inStock: true,
        featured: false,
        tags: ['borewell', 'ms'],
        sizes: [
          { size: '6 inch', rate: 900, unit: 'per metre' },
          { size: '8 inch', rate: 1300, unit: 'per metre' },
        ],
      } as never,
      overrideAccess: true,
    })
    prodIds.push(pAlpha.id)

    const pBeta = await payload.create({
      collection: 'products',
      data: {
        name: `Beta PVC Screen ${suffix}`,
        category: childCat.id,
        brand: brandB.id,
        shortSpec: 'Ribbed slotted screen pipe',
        _status: 'published',
        inStock: false,
        featured: true,
        tags: ['pvc', 'borewell'],
        sizes: [{ size: '5 inch', rate: 620, unit: 'per metre' }],
      } as never,
      overrideAccess: true,
    })
    prodIds.push(pBeta.id)

    const pGamma = await payload.create({
      collection: 'products',
      data: {
        name: `Gamma GI Collar ${suffix}`,
        category: parentCat.id,
        brand: brandA.id,
        shortSpec: 'Threaded galvanized coupling',
        _status: 'published',
        inStock: true,
        featured: true,
        tags: ['collar', 'gi'],
        sizes: [{ size: '6 inch', rate: 250, unit: 'per piece' }],
      } as never,
      overrideAccess: true,
    })
    prodIds.push(pGamma.id)

    const pDraft = await payload.create({
      collection: 'products',
      data: {
        name: `Draft Hidden Pipe ${suffix}`,
        category: parentCat.id,
        brand: brandA.id,
        shortSpec: 'Should never appear publicly',
        _status: 'draft',
        inStock: true,
        featured: true,
        tags: ['borewell'],
        sizes: [{ size: '6 inch', rate: 100, unit: 'per metre' }],
      } as never,
      overrideAccess: true,
    })
    prodIds.push(pDraft.id)

    // Categories & Brands
    const cats = await listCategories()
    ok('listCategories returns seeded categories', cats.some((c) => c.id === parentCat.id) && cats.some((c) => c.id === childCat.id))
    const fetchedCat = await getCategoryBySlug(parentCat.slug)
    ok('getCategoryBySlug finds category', fetchedCat?.id === parentCat.id)

    const authBrands = await listBrands({ authorizedOnly: true })
    ok(
      'listBrands(authorizedOnly) includes authorized and excludes unauthorized',
      authBrands.some((b) => b.id === brandA.id) && !authBrands.some((b) => b.id === brandB.id),
    )

    // Parent category query includes child category products, excludes draft
    const byParent = await queryProducts({ categorySlug: parentCat.slug, limit: 20 })
    ok(
      'parent category includes child category products and excludes drafts',
      byParent.totalDocs === 3 && !byParent.docs.some((p) => p.id === pDraft.id),
    )

    // Child category query
    const byChild = await queryProducts({ categorySlug: childCat.slug })
    ok('child category returns only child products', byChild.totalDocs === 1 && byChild.docs[0].id === pBeta.id)

    // Filter by brand + inStock + size
    const byBrandAndStock = await queryProducts({
      categorySlug: parentCat.slug,
      brandSlug: brandA.slug,
      inStock: true,
      size: '6 inch',
    })
    ok(
      'filter by brand + inStock + size narrows accurately',
      byBrandAndStock.totalDocs === 2 &&
        byBrandAndStock.docs.every((p) => p.id === pAlpha.id || p.id === pGamma.id),
    )

    // Search by name, spec, and tag (plus non-tag search word)
    const searchSpec = await queryProducts({ categorySlug: parentCat.slug, search: 'galvanized' })
    ok('search by shortSpec works', searchSpec.totalDocs === 1 && searchSpec.docs[0].id === pGamma.id)

    const searchTag = await queryProducts({ categorySlug: parentCat.slug, search: 'collar' })
    ok('search by tag works', searchTag.totalDocs === 1 && searchTag.docs[0].id === pGamma.id)

    // Sort by name and featured
    const sortName = await queryProducts({ categorySlug: parentCat.slug, sort: 'name' })
    ok(
      'sort by name orders alphabetically',
      sortName.docs.map((p) => p.id).join(',') === `${pAlpha.id},${pBeta.id},${pGamma.id}`,
    )

    const sortFeatured = await queryProducts({ categorySlug: parentCat.slug, sort: 'featured' })
    ok('sort by featured puts featured items first', Boolean(sortFeatured.docs[0]?.featured))

    // Pagination
    const page1 = await queryProducts({ categorySlug: parentCat.slug, sort: 'name', page: 1, limit: 2 })
    const page2 = await queryProducts({ categorySlug: parentCat.slug, sort: 'name', page: 2, limit: 2 })
    ok(
      'pagination returns correct page counts and slices',
      page1.docs.length === 2 && page1.hasNextPage && page2.docs.length === 1 && page2.hasPrevPage,
    )

    // Product slug lookup (published vs draft)
    const foundPub = await getProductBySlug(pAlpha.slug)
    const foundDraft = await getProductBySlug(pDraft.slug)
    ok('getProductBySlug returns published and hides draft', foundPub?.id === pAlpha.id && foundDraft === null)

    // Public site settings never expose enquiryEmail
    const settings = await getPublicSiteSettings()
    ok(
      'getPublicSiteSettings returns public info without enquiryEmail',
      Boolean(settings.companyName) && !('enquiryEmail' in settings),
    )
  } finally {
    for (const id of prodIds) {
      await payload.delete({ collection: 'products', id, overrideAccess: true }).catch(() => {})
    }
    for (const id of [...catIds].reverse()) {
      await payload.delete({ collection: 'categories', id, overrideAccess: true }).catch(() => {})
    }
    for (const id of brandIds) {
      await payload.delete({ collection: 'brands', id, overrideAccess: true }).catch(() => {})
    }
    console.log('cleanup: test catalogue data deleted')
  }

  process.exit(process.exitCode ?? 0)
}

run().catch((e) => {
  console.error(e)
  process.exit(1)
})
