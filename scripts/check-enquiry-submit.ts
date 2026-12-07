import { getPayload } from 'payload'

import config from '../src/payload.config'
import { submitEnquiry } from '../src/lib/enquiry-server'
import { hashRateLimitKey } from '../src/lib/rate-limit'

const ok = (label: string, pass: boolean) => {
  console.log(`${pass ? 'PASS' : 'FAIL'}  ${label}`)
  if (!pass) process.exitCode = 1
}

const run = async () => {
  const payload = await getPayload({ config })
  const suffix = Date.now()
  let catId: number | null = null
  const prodIds: number[] = []
  const enqIds: number[] = []

  try {
    const cat = await payload.create({
      collection: 'categories',
      data: { name: `SubCat ${suffix}` } as never,
      overrideAccess: true,
    })
    catId = cat.id

    const p1 = await payload.create({
      collection: 'products',
      data: {
        name: `SubPipe1 ${suffix}`,
        category: cat.id,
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
        name: `SubCollar2 ${suffix}`,
        category: cat.id,
        _status: 'published',
        callForRate: true,
        sizes: [{ size: '6 inch', unit: 'per piece' }],
      } as never,
      overrideAccess: true,
    })
    prodIds.push(p2.id)

    const pDraft = await payload.create({
      collection: 'products',
      data: {
        name: `SubDraft ${suffix}`,
        category: cat.id,
        _status: 'draft',
        callForRate: false,
        sizes: [{ size: '4 inch', rate: 400, unit: 'per piece' }],
      } as never,
      overrideAccess: true,
    })
    prodIds.push(pDraft.id)

    // Field validation checks
    const badName = await submitEnquiry({
      name: 'A',
      mobile: '9876543210',
      place: 'Mysore',
      note: '',
      items: [{ productId: p1.id, size: '6 inch', qty: 1 }],
    })
    ok('short name returns field error', !badName.ok && Boolean(badName.fieldErrors.name))

    const badMobile = await submitEnquiry({
      name: 'Suresh',
      mobile: '5123456789',
      place: 'Mysore',
      note: '',
      items: [{ productId: p1.id, size: '6 inch', qty: 1 }],
    })
    ok('invalid mobile returns field error', !badMobile.ok && Boolean(badMobile.fieldErrors.mobile))

    const badPlace = await submitEnquiry({
      name: 'Suresh',
      mobile: '9876543210',
      place: '',
      note: '',
      items: [{ productId: p1.id, size: '6 inch', qty: 1 }],
    })
    ok('missing place returns field error', !badPlace.ok && Boolean(badPlace.fieldErrors.place))

    const badNote = await submitEnquiry({
      name: 'Suresh',
      mobile: '9876543210',
      place: 'Mysore',
      note: 'x'.repeat(501),
      items: [{ productId: p1.id, size: '6 inch', qty: 1 }],
    })
    ok('note over 500 chars returns field error', !badNote.ok && Boolean(badNote.fieldErrors.note))

    const badItems = await submitEnquiry({
      name: 'Suresh',
      mobile: '9876543210',
      place: 'Mysore',
      note: '',
      items: [],
    })
    ok('empty items returns field error', !badItems.ok && Boolean(badItems.fieldErrors.items))

    const badQty = await submitEnquiry({
      name: 'Suresh',
      mobile: '9876543210',
      place: 'Mysore',
      note: '',
      items: [{ productId: p1.id, size: '6 inch', qty: 0 }],
    })
    ok('qty < 1 returns field error', !badQty.ok && Boolean(badQty.fieldErrors.items))

    // Tampered product ID, draft product ID, and invalid size checks
    const tamperedProd = await submitEnquiry({
      name: 'Suresh',
      mobile: '9876543210',
      place: 'Mysore',
      note: '',
      items: [{ productId: 99999999, size: '6 inch', qty: 1 }],
    })
    ok('tampered product ID is rejected', !tamperedProd.ok)

    const draftAttempt = await submitEnquiry({
      name: 'Suresh',
      mobile: '9876543210',
      place: 'Mysore',
      note: '',
      items: [{ productId: pDraft.id, size: '4 inch', qty: 1 }],
    })
    ok('draft product ID is rejected', !draftAttempt.ok)

    const tamperedSize = await submitEnquiry({
      name: 'Suresh',
      mobile: '9876543210',
      place: 'Mysore',
      note: '',
      items: [{ productId: p1.id, size: '99 inch', qty: 1 }],
    })
    ok('tampered size is rejected', !tamperedSize.ok)

    // Valid multi-item submission
    const good = await submitEnquiry({
      name: 'Suresh Gowda',
      mobile: '+91 9876543210',
      place: 'KR Nagar',
      note: 'Call before dispatch',
      items: [
        { productId: p1.id, size: '6 inch', qty: 10 },
        { productId: p2.id, size: '6 inch', qty: 4 },
      ],
    })
    if (good.ok) enqIds.push(good.enquiryId)
    ok('valid multi-item enquiry saves cleanly', good.ok && Boolean(good.referenceCode))

    if (good.ok) {
      const saved = await payload.findByID({
        collection: 'enquiries',
        id: good.enquiryId,
        overrideAccess: true,
      })
      ok(
        'saved enquiry snapshots items, rates, and normalized mobile',
        saved.mobile === '9876543210' &&
          saved.items.length === 2 &&
          saved.items[0].productName === p1.name &&
          saved.items[0].rate === 800 &&
          saved.items[1].rate == null,
      )
    }
  } finally {
    for (const id of enqIds) {
      await payload.delete({ collection: 'enquiries', id, overrideAccess: true }).catch(() => {})
    }
    await payload
      .delete({
        collection: 'enquiry-rate-limits',
        where: { keyHash: { equals: hashRateLimitKey('mobile', '9876543210') } },
        overrideAccess: true,
      })
      .catch(() => {})
    for (const id of prodIds) {
      await payload.delete({ collection: 'products', id, overrideAccess: true }).catch(() => {})
    }
    if (catId) await payload.delete({ collection: 'categories', id: catId, overrideAccess: true }).catch(() => {})
    console.log('cleanup: test enquiry submit data deleted')
  }

  process.exit(process.exitCode ?? 0)
}

run().catch((e) => {
  console.error(e)
  process.exit(1)
})
