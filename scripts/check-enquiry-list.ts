import { getPayload } from 'payload'
import config from '../src/payload.config'

const ok = (label: string, pass: boolean) => {
  console.log(`${pass ? 'PASS' : 'FAIL'}  ${label}`)
  if (!pass) process.exitCode = 1
}

const run = async () => {
  const payload = await getPayload({ config })
  const enqCfg = payload.collections.enquiries.config

  ok(
    'defaultColumns has date, name, mobile, place, items, status, source',
    ['createdAt', 'name', 'mobile', 'place', 'items', 'status', 'source'].every((col) =>
      enqCfg.admin?.defaultColumns?.includes(col),
    ),
  )
  ok(
    'listSearchableFields includes name and mobile',
    ['name', 'mobile'].every((f) => enqCfg.admin?.listSearchableFields?.includes(f)),
  )
  ok('defaultSort is newest first (-createdAt)', enqCfg.defaultSort === '-createdAt')

  const users = await payload.find({ collection: 'users', overrideAccess: true, limit: 1 })
  const admin = users.docs[0]
  if (!admin) throw new Error('No admin user found in DB')

  const suffix = Date.now()
  const mobileNew = `9${String(suffix).slice(-9)}`
  const mobileCalled = `8${String(suffix).slice(-9)}`
  const enqIds: number[] = []
  let catId: number | null = null
  let prodId: number | null = null

  try {
    const cat = await payload.create({
      collection: 'categories',
      data: { name: `ListCat ${suffix}` } as never,
      overrideAccess: true,
    })
    catId = cat.id

    const prod = await payload.create({
      collection: 'products',
      data: {
        name: `ListPipe ${suffix}`,
        category: cat.id,
        _status: 'published',
        callForRate: false,
        sizes: [{ size: '6 inch', rate: 700, unit: 'per metre' }],
      } as never,
      overrideAccess: true,
    })
    prodId = prod.id

    const eNew = await payload.create({
      collection: 'enquiries',
      data: {
        name: `Raju ${suffix}`,
        mobile: mobileNew,
        place: 'Mysore',
        source: 'cart',
        status: 'new',
        items: [
          { product: prod.id, productName: prod.name, size: '6 inch', qty: 3, unit: 'per metre', rate: 700 },
        ],
      } as never,
      overrideAccess: true,
    })
    enqIds.push(eNew.id)

    const eCalled = await payload.create({
      collection: 'enquiries',
      data: {
        name: `Vinay ${suffix}`,
        mobile: mobileCalled,
        place: 'KR Nagar',
        source: 'product_page',
        status: 'called',
        items: [
          { product: prod.id, productName: prod.name, size: '6 inch', qty: 5, unit: 'per metre', rate: 700 },
        ],
      } as never,
      overrideAccess: true,
    })
    enqIds.push(eCalled.id)

    // Filter to "new" only
    const newOnly = await payload.find({
      collection: 'enquiries',
      where: { and: [{ id: { in: enqIds } }, { status: { equals: 'new' } }] },
      overrideAccess: false,
      user: admin,
    })
    ok('status=new filter returns only New enquiries', newOnly.totalDocs === 1 && newOnly.docs[0].id === eNew.id)

    // Search by mobile
    const byMobile = await payload.find({
      collection: 'enquiries',
      where: { mobile: { like: mobileCalled } },
      overrideAccess: false,
      user: admin,
    })
    ok('search by mobile finds matching enquiry', byMobile.totalDocs === 1 && byMobile.docs[0].id === eCalled.id)

    // Date range + newest first sort
    const since = new Date(Date.now() - 60_000).toISOString()
    const recent = await payload.find({
      collection: 'enquiries',
      where: { and: [{ id: { in: enqIds } }, { createdAt: { greater_than_equal: since } }] },
      sort: '-createdAt',
      overrideAccess: false,
      user: admin,
    })
    ok('date range returns newest first', recent.totalDocs === 2 && recent.docs[0].id === eCalled.id)
  } finally {
    for (const id of enqIds) {
      await payload.delete({ collection: 'enquiries', id, overrideAccess: true }).catch(() => {})
    }
    if (prodId) await payload.delete({ collection: 'products', id: prodId, overrideAccess: true }).catch(() => {})
    if (catId) await payload.delete({ collection: 'categories', id: catId, overrideAccess: true }).catch(() => {})
    console.log('cleanup: test enquiry list data deleted')
  }

  process.exit(process.exitCode ?? 0)
}

run().catch((e) => {
  console.error(e)
  process.exit(1)
})
