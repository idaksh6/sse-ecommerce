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
  let catId: number | null = null
  let prodId: number | null = null
  let enquiryId: number | null = null

  try {
    const cat = await payload.create({
      collection: 'categories',
      data: { name: `EnqCat ${suffix}` } as never,
      overrideAccess: true,
    })
    catId = cat.id

    const prod = await payload.create({
      collection: 'products',
      data: {
        name: `EnqPipe ${suffix}`,
        category: cat.id,
        _status: 'published',
        callForRate: false,
        sizes: [{ size: '6 inch', rate: 850, unit: 'per metre' }],
      } as never,
      overrideAccess: true,
    })
    prodId = prod.id

    // Public cannot read or create enquiries
    let publicReadBlocked = false
    try {
      await payload.find({ collection: 'enquiries', overrideAccess: false })
    } catch {
      publicReadBlocked = true
    }
    ok('logged-out user cannot read enquiries', publicReadBlocked)

    let publicCreateBlocked = false
    try {
      await payload.create({
        collection: 'enquiries',
        data: {
          name: 'Test Customer',
          mobile: '9876543210',
          place: 'Mysore',
          items: [{ product: prod.id, productName: prod.name, size: '6 inch', qty: 2 }],
        } as never,
        overrideAccess: false,
      })
    } catch {
      publicCreateBlocked = true
    }
    ok('logged-out user cannot create enquiry directly', publicCreateBlocked)

    // Invalid Indian mobile rejected
    let invalidMobileBlocked = false
    try {
      const bad = await payload.create({
        collection: 'enquiries',
        data: {
          name: 'Bad Mobile',
          mobile: '5123456789',
          place: 'Mysore',
          items: [{ product: prod.id, productName: prod.name, size: '6 inch', qty: 1 }],
        } as never,
        overrideAccess: true,
      })
      enquiryId = bad.id
    } catch {
      invalidMobileBlocked = true
    }
    ok('invalid Indian mobile is rejected', invalidMobileBlocked)

    // Valid enquiry created (with +91 normalization, auto referenceCode, default status 'new')
    const created = await payload.create({
      collection: 'enquiries',
      data: {
        name: 'Ramesh Kumar',
        mobile: '+91 9876543210',
        place: 'KR Nagar',
        note: 'Need delivery tomorrow',
        source: 'cart',
        items: [
          {
            product: prod.id,
            productName: prod.name,
            size: '6 inch',
            qty: 5,
            unit: 'per metre',
            rate: 850,
          },
        ],
      } as never,
      overrideAccess: true,
    })
    enquiryId = created.id
    ok(
      'enquiry saves with normalized mobile, referenceCode, and default status=new',
      created.mobile === '9876543210' &&
        /^SSE-\d{8}-[A-F0-9]{4}$/.test(created.referenceCode ?? '') &&
        created.status === 'new',
    )

    // Admin can view and update status
    const fetched = await payload.findByID({
      collection: 'enquiries',
      id: created.id,
      overrideAccess: false,
      user: admin,
    })
    const updated = await payload.update({
      collection: 'enquiries',
      id: created.id,
      data: { status: 'called', staffNotes: 'Spoke with customer, quoting today' },
      overrideAccess: false,
      user: admin,
    })
    ok(
      'admin can view and update enquiry status',
      fetched.id === created.id && updated.status === 'called',
    )
  } finally {
    if (enquiryId) await payload.delete({ collection: 'enquiries', id: enquiryId, overrideAccess: true }).catch(() => {})
    if (prodId) await payload.delete({ collection: 'products', id: prodId, overrideAccess: true }).catch(() => {})
    if (catId) await payload.delete({ collection: 'categories', id: catId, overrideAccess: true }).catch(() => {})
    console.log('cleanup: test enquiry, product, and category deleted')
  }

  process.exit(process.exitCode ?? 0)
}

run().catch((e) => {
  console.error(e)
  process.exit(1)
})
