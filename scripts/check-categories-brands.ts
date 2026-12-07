import { getPayload } from 'payload'
import config from '../src/payload.config'

const ok = (label: string, pass: boolean) => {
  console.log(`${pass ? 'PASS' : 'FAIL'}  ${label}`)
  if (!pass) process.exitCode = 1
}

const run = async () => {
  const payload = await getPayload({ config })
  const createdCategoryIds: number[] = []
  const createdBrandIds: number[] = []
  const suffix = Date.now()

  try {
    // Public cannot create category or brand
    let publicCatBlocked = false
    try {
      await payload.create({
        collection: 'categories',
        data: { name: `Unauth Cat ${suffix}` } as never,
        overrideAccess: false,
      })
    } catch {
      publicCatBlocked = true
    }
    ok('logged-out user cannot create category', publicCatBlocked)

    let publicBrandBlocked = false
    try {
      await payload.create({
        collection: 'brands',
        data: { name: `Unauth Brand ${suffix}` } as never,
        overrideAccess: false,
      })
    } catch {
      publicBrandBlocked = true
    }
    ok('logged-out user cannot create brand', publicBrandBlocked)

    // Create 3 categories (2 top-level, 1 child)
    const cat1 = await payload.create({
      collection: 'categories',
      data: { name: `MS & GI Collars ${suffix}`, sortOrder: 1 } as never,
      overrideAccess: true,
    })
    createdCategoryIds.push(cat1.id)
    ok('category 1 auto-slug generated', cat1.slug === `ms-gi-collars-${suffix}`)

    const cat2 = await payload.create({
      collection: 'categories',
      data: { name: `PVC Pipes ${suffix}`, sortOrder: 2 } as never,
      overrideAccess: true,
    })
    createdCategoryIds.push(cat2.id)

    const child = await payload.create({
      collection: 'categories',
      data: { name: `Slotted Pipes ${suffix}`, parent: cat2.id, sortOrder: 1 } as never,
      overrideAccess: true,
    })
    createdCategoryIds.push(child.id)
    ok('3 categories (including 1 child) created', Boolean(cat1.id && cat2.id && child.id))

    // Public can read categories
    const publicCats = await payload.find({
      collection: 'categories',
      where: { id: { in: createdCategoryIds } },
      overrideAccess: false,
    })
    ok('logged-out user can read categories', publicCats.totalDocs === 3)

    // Duplicate slug refused
    let dupCatBlocked = false
    try {
      const dup = await payload.create({
        collection: 'categories',
        data: { name: `Duplicate ${suffix}`, slug: cat1.slug },
        overrideAccess: true,
      })
      createdCategoryIds.push(dup.id)
    } catch {
      dupCatBlocked = true
    }
    ok('duplicate category slug is rejected', dupCatBlocked)

    // 2-level nesting refused (child as parent)
    let grandchildBlocked = false
    try {
      const gc = await payload.create({
        collection: 'categories',
        data: { name: `Grandchild ${suffix}`, parent: child.id } as never,
        overrideAccess: true,
      })
      createdCategoryIds.push(gc.id)
    } catch {
      grandchildBlocked = true
    }
    ok('2-level category nesting is rejected', grandchildBlocked)

    // Parent that already has children cannot become a child
    let reparentBlocked = false
    try {
      await payload.update({
        collection: 'categories',
        id: cat2.id,
        data: { parent: cat1.id },
        overrideAccess: true,
      })
    } catch {
      reparentBlocked = true
    }
    ok('category with children cannot become a child', reparentBlocked)

    // Create 2 brands
    const b1 = await payload.create({
      collection: 'brands',
      data: { name: `Supreme Pipes ${suffix}`, showInAuthorizedBrands: true } as never,
      overrideAccess: true,
    })
    createdBrandIds.push(b1.id)

    const b2 = await payload.create({
      collection: 'brands',
      data: { name: `Finolex ${suffix}`, showInAuthorizedBrands: false } as never,
      overrideAccess: true,
    })
    createdBrandIds.push(b2.id)
    ok('2 brands created with auto-slugs', b1.slug === `supreme-pipes-${suffix}` && b2.slug === `finolex-${suffix}`)

    // Duplicate brand slug refused
    let dupBrandBlocked = false
    try {
      const dupB = await payload.create({
        collection: 'brands',
        data: { name: `Dup Brand ${suffix}`, slug: b1.slug },
        overrideAccess: true,
      })
      createdBrandIds.push(dupB.id)
    } catch {
      dupBrandBlocked = true
    }
    ok('duplicate brand slug is rejected', dupBrandBlocked)
  } finally {
    // Delete children before parents
    for (const id of [...createdCategoryIds].reverse()) {
      await payload.delete({ collection: 'categories', id, overrideAccess: true }).catch(() => {})
    }
    for (const id of createdBrandIds) {
      await payload.delete({ collection: 'brands', id, overrideAccess: true }).catch(() => {})
    }
    console.log('cleanup: test categories and brands deleted')
  }

  process.exit(process.exitCode ?? 0)
}

run().catch((e) => {
  console.error(e)
  process.exit(1)
})
