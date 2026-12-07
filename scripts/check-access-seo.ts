import { getPayload } from 'payload'
import config from '../src/payload.config'

const ok = (label: string, pass: boolean) => {
  console.log(`${pass ? 'PASS' : 'FAIL'}  ${label}`)
  if (!pass) process.exitCode = 1
}

const run = async () => {
  const payload = await getPayload({ config })
  const users = await payload.find({ collection: 'users', overrideAccess: true, limit: 1 })
  const admin = users.docs[0]
  if (!admin) throw new Error('No admin user found in DB')

  const suffix = Date.now()
  const createdProductIds: number[] = []
  let catId: number | null = null

  try {
    // Check SEO tab is injected on products and categories
    const productsCfg = payload.collections.products.config
    const categoriesCfg = payload.collections.categories.config
    const hasTabsWithSeo = (fields: typeof productsCfg.fields) =>
      fields.some(
        (f) =>
          f.type === 'tabs' &&
          f.tabs.some((tab) => 'label' in tab && String(tab.label).toLowerCase() === 'seo'),
      )

    ok('SEO tab added to Products', hasTabsWithSeo(productsCfg.fields))
    ok('SEO tab added to Categories', hasTabsWithSeo(categoriesCfg.fields))

    const cat = await payload.create({
      collection: 'categories',
      data: {
        name: `SEO Cat ${suffix}`,
        meta: { title: `SEO Cat Title ${suffix}`, description: 'Category SEO description' },
      } as never,
      overrideAccess: false,
      user: admin,
    })
    catId = cat.id
    ok('category SEO metadata saved', cat.meta?.title === `SEO Cat Title ${suffix}`)

    const draftProd = await payload.create({
      collection: 'products',
      data: {
        name: `Draft Pipe ${suffix}`,
        category: catId,
        _status: 'draft',
        callForRate: false,
        sizes: [{ size: '4 inch', rate: 500, unit: 'per piece' }],
        meta: { title: `Draft SEO ${suffix}`, description: 'Draft desc' },
      } as never,
      overrideAccess: false,
      user: admin,
    })
    createdProductIds.push(draftProd.id)

    const pubProd = await payload.create({
      collection: 'products',
      data: {
        name: `Published Pipe ${suffix}`,
        category: catId,
        _status: 'published',
        callForRate: false,
        sizes: [{ size: '6 inch', rate: 900, unit: 'per metre' }],
        meta: { title: `Published SEO ${suffix}`, description: 'Published desc' },
      } as never,
      overrideAccess: false,
      user: admin,
    })
    createdProductIds.push(pubProd.id)

    // Logged-out read returns ONLY published product
    const publicRes = await payload.find({
      collection: 'products',
      where: { id: { in: createdProductIds } },
      overrideAccess: false,
    })
    ok(
      'logged-out read excludes draft products and returns published',
      publicRes.totalDocs === 1 &&
        publicRes.docs[0].id === pubProd.id &&
        publicRes.docs[0].meta?.title === `Published SEO ${suffix}`,
    )

    // Logged-out write is refused
    let publicCreateBlocked = false
    try {
      await payload.create({
        collection: 'products',
        data: {
          name: `Blocked ${suffix}`,
          category: catId,
          _status: 'published',
          sizes: [{ size: '4 inch', rate: 100, unit: 'per piece' }],
        } as never,
        overrideAccess: false,
      })
    } catch {
      publicCreateBlocked = true
    }
    ok('logged-out create product is refused', publicCreateBlocked)

    // Admin sees both draft and published
    const adminRes = await payload.find({
      collection: 'products',
      where: { id: { in: createdProductIds } },
      overrideAccess: false,
      user: admin,
    })
    ok('signed-in admin sees both draft and published products', adminRes.totalDocs === 2)
  } finally {
    for (const id of createdProductIds) {
      await payload.delete({ collection: 'products', id, overrideAccess: true }).catch(() => {})
    }
    if (catId) await payload.delete({ collection: 'categories', id: catId, overrideAccess: true }).catch(() => {})
    console.log('cleanup: test SEO products and category deleted')
  }

  process.exit(process.exitCode ?? 0)
}

run().catch((e) => {
  console.error(e)
  process.exit(1)
})
