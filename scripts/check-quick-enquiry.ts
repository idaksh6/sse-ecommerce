import { getPayload } from 'payload'

import config from '../src/payload.config'
import { buildTelLink, buildWhatsAppLink } from '../src/lib/contact-links'
import { submitEnquiry } from '../src/lib/enquiry-server'
import { hashRateLimitKey } from '../src/lib/rate-limit'

const ok = (label: string, pass: boolean) => {
  console.log(`${pass ? 'PASS' : 'FAIL'}  ${label}`)
  if (!pass) process.exitCode = 1
}

const run = async () => {
  ok('buildTelLink formats Indian number cleanly', buildTelLink('+91 94497-75846') === 'tel:+919449775846')
  ok('buildTelLink returns null for invalid/empty input', buildTelLink('') === null && buildTelLink('12') === null)

  const wa10 = buildWhatsAppLink({
    phone: '9449775846',
    productName: 'MS Casing Pipe',
    size: '6 inch',
    qty: 12,
  })
  ok(
    'buildWhatsAppLink prefixes 91 and encodes product, size, qty',
    Boolean(
      wa10 &&
        wa10.startsWith('https://wa.me/919449775846?text=') &&
        decodeURIComponent(wa10).includes('MS Casing Pipe (6 inch) x 12'),
    ),
  )

  const wa0 = buildWhatsAppLink({ phone: '09449775846', productName: 'GI Collar' })
  ok('buildWhatsAppLink strips leading 0 and adds 91', Boolean(wa0?.startsWith('https://wa.me/919449775846?text=')))

  // Save a quick enquiry with source = product_page
  const payload = await getPayload({ config })
  const suffix = Date.now()
  const mobile = `9${String(suffix).slice(-9)}`
  const ip = `203.0.113.${(suffix % 200) + 1}`
  let catId: number | null = null
  let prodId: number | null = null
  let enqId: number | null = null

  try {
    const cat = await payload.create({
      collection: 'categories',
      data: { name: `QuickCat ${suffix}` } as never,
      overrideAccess: true,
    })
    catId = cat.id

    const prod = await payload.create({
      collection: 'products',
      data: {
        name: `QuickPipe ${suffix}`,
        category: cat.id,
        _status: 'published',
        callForRate: false,
        sizes: [{ size: '8 inch', rate: 1250, unit: 'per metre' }],
      } as never,
      overrideAccess: true,
    })
    prodId = prod.id

    const res = await submitEnquiry(
      {
        name: 'Prakash',
        mobile,
        place: 'Hunsur',
        note: 'Need rate for 20 lengths',
        source: 'product_page',
        items: [{ productId: prod.id, size: '8 inch', qty: 20 }],
      },
      { ip },
    )
    if (res.ok) enqId = res.enquiryId

    const saved = res.ok
      ? await payload.findByID({ collection: 'enquiries', id: res.enquiryId, overrideAccess: true })
      : null

    ok(
      'quick enquiry saves with source=product_page',
      res.ok &&
        saved?.source === 'product_page' &&
        saved.items[0]?.size === '8 inch' &&
        saved.items[0]?.qty === 20,
    )
  } finally {
    if (enqId) await payload.delete({ collection: 'enquiries', id: enqId, overrideAccess: true }).catch(() => {})
    await payload
      .delete({
        collection: 'enquiry-rate-limits',
        where: { keyHash: { in: [hashRateLimitKey('mobile', mobile), hashRateLimitKey('ip', ip)] } },
        overrideAccess: true,
      })
      .catch(() => {})
    if (prodId) await payload.delete({ collection: 'products', id: prodId, overrideAccess: true }).catch(() => {})
    if (catId) await payload.delete({ collection: 'categories', id: catId, overrideAccess: true }).catch(() => {})
    console.log('cleanup: test quick enquiry data deleted')
  }

  process.exit(process.exitCode ?? 0)
}

run().catch((e) => {
  console.error(e)
  process.exit(1)
})
