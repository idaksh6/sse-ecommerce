import { getPayload } from 'payload'

import config from '../src/payload.config'
import { buildTelLink, buildWhatsAppLink } from '../src/lib/contact-links'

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
  const mobile = `9${String(suffix).slice(-9)}`
  let catId: number | null = null
  let prodId: number | null = null
  let enqId: number | null = null

  try {
    const cat = await payload.create({
      collection: 'categories',
      data: { name: `DetCat ${suffix}` } as never,
      overrideAccess: true,
    })
    catId = cat.id

    const prod = await payload.create({
      collection: 'products',
      data: {
        name: `DetPipe ${suffix}`,
        category: cat.id,
        _status: 'published',
        callForRate: false,
        sizes: [{ size: '6 inch', rate: 820, unit: 'per metre' }],
      } as never,
      overrideAccess: true,
    })
    prodId = prod.id

    const enq = await payload.create({
      collection: 'enquiries',
      data: {
        name: 'Shankar',
        mobile,
        place: 'Mandya',
        note: 'Morning call',
        source: 'cart',
        status: 'new',
        items: [
          { product: prod.id, productName: prod.name, size: '6 inch', qty: 4, unit: 'per metre', rate: 820 },
        ],
      } as never,
      overrideAccess: true,
    })
    enqId = enq.id

    // Admin updates status & staffNotes while customer fields stay locked
    const updated = await payload.update({
      collection: 'enquiries',
      id: enq.id,
      data: {
        status: 'called',
        staffNotes: 'Quoted ₹820/m, customer confirming tomorrow',
        name: 'Tampered Name',
        mobile: '6000000000',
        place: 'Tampered Place',
      },
      overrideAccess: false,
      user: admin,
    })

    ok(
      'admin can update status and staffNotes',
      updated.status === 'called' &&
        updated.staffNotes === 'Quoted ₹820/m, customer confirming tomorrow',
    )
    ok(
      'customer fields remain read-only on update',
      updated.name === 'Shankar' && updated.mobile === mobile && updated.place === 'Mandya',
    )

    const tel = buildTelLink(updated.mobile)
    const wa = buildWhatsAppLink({
      phone: updated.mobile,
      customText: `Hello ${updated.name}, this is SSE Hardware regarding your enquiry ${updated.referenceCode}.`,
    })
    ok(
      'call and WhatsApp links target customer mobile and reference',
      tel === `tel:${mobile}` &&
        Boolean(wa?.startsWith(`https://wa.me/91${mobile}?text=`)) &&
        Boolean(wa && decodeURIComponent(wa).includes(updated.referenceCode ?? '')),
    )
  } finally {
    if (enqId) await payload.delete({ collection: 'enquiries', id: enqId, overrideAccess: true }).catch(() => {})
    if (prodId) await payload.delete({ collection: 'products', id: prodId, overrideAccess: true }).catch(() => {})
    if (catId) await payload.delete({ collection: 'categories', id: catId, overrideAccess: true }).catch(() => {})
    console.log('cleanup: test enquiry detail data deleted')
  }

  process.exit(process.exitCode ?? 0)
}

run().catch((e) => {
  console.error(e)
  process.exit(1)
})
