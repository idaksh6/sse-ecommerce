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
  let prodId: number | null = null
  const enqIds: number[] = []
  const trackedHashes: string[] = []

  const mobile1 = `9${String(suffix).slice(-9)}`
  const mobile2 = `8${String(suffix).slice(-9)}`
  const mobile3 = `7${String(suffix).slice(-9)}`
  const ip1 = `203.0.113.${suffix % 200}`
  const ip2 = `198.51.100.${suffix % 200}`

  trackedHashes.push(
    hashRateLimitKey('mobile', mobile1),
    hashRateLimitKey('mobile', mobile2),
    hashRateLimitKey('mobile', mobile3),
    hashRateLimitKey('ip', ip1),
    hashRateLimitKey('ip', ip2),
  )

  try {
    const cat = await payload.create({
      collection: 'categories',
      data: { name: `SpamCat ${suffix}` } as never,
      overrideAccess: true,
    })
    catId = cat.id

    const prod = await payload.create({
      collection: 'products',
      data: {
        name: `SpamPipe ${suffix}`,
        category: cat.id,
        _status: 'published',
        callForRate: false,
        sizes: [{ size: '6 inch', rate: 750, unit: 'per metre' }],
      } as never,
      overrideAccess: true,
    })
    prodId = prod.id

    // Public cannot read rate limits
    let rlBlocked = false
    try {
      await payload.find({ collection: 'enquiry-rate-limits', overrideAccess: false })
    } catch {
      rlBlocked = true
    }
    ok('public cannot read enquiry-rate-limits', rlBlocked)

    // Honeypot submission is silently ignored and not saved
    const beforeCount = await payload.count({ collection: 'enquiries', overrideAccess: true })
    const botRes = await submitEnquiry(
      {
        name: 'Spam Bot',
        mobile: mobile1,
        place: 'Botville',
        note: 'Buy cheap SEO',
        website: 'https://spam-bot.example.com',
        items: [{ productId: prod.id, size: '6 inch', qty: 1 }],
      },
      { ip: ip1 },
    )
    const afterCount = await payload.count({ collection: 'enquiries', overrideAccess: true })
    ok(
      'honeypot submission returns ok silently without saving to DB',
      botRes.ok && botRes.enquiryId === 0 && afterCount.totalDocs === beforeCount.totalDocs,
    )

    // 3 enquiries from same mobile succeed; 4th gets friendly "please call us" message
    for (let i = 1; i <= 3; i++) {
      const res = await submitEnquiry(
        {
          name: `Customer ${i}`,
          mobile: mobile1,
          place: 'Mysore',
          note: '',
          items: [{ productId: prod.id, size: '6 inch', qty: i }],
        },
        { ip: `192.0.2.${i}` },
      )
      if (res.ok) {
        enqIds.push(res.enquiryId)
        trackedHashes.push(hashRateLimitKey('ip', `192.0.2.${i}`))
      }
      ok(`mobile submit #${i} succeeds`, res.ok)
    }

    const fourthMobile = await submitEnquiry(
      {
        name: 'Customer 4',
        mobile: mobile1,
        place: 'Mysore',
        note: '',
        items: [{ productId: prod.id, size: '6 inch', qty: 1 }],
      },
      { ip: '192.0.2.99' },
    )
    ok(
      '4th submit from same mobile is blocked with friendly call message',
      !fourthMobile.ok && /call us/i.test(fourthMobile.formError),
    )

    // 5 enquiries from same IP (using different mobiles) succeed; 6th is blocked
    for (let i = 1; i <= 5; i++) {
      const m = i <= 2 ? mobile2 : i <= 4 ? mobile3 : `6${String(suffix + i).slice(-9)}`
      trackedHashes.push(hashRateLimitKey('mobile', m))
      const res = await submitEnquiry(
        {
          name: `IP Customer ${i}`,
          mobile: m,
          place: 'KR Nagar',
          note: '',
          items: [{ productId: prod.id, size: '6 inch', qty: 1 }],
        },
        { ip: ip2 },
      )
      if (res.ok) enqIds.push(res.enquiryId)
      ok(`IP submit #${i} succeeds`, res.ok)
    }

    const extraMobile = `6${String(suffix + 99).slice(-9)}`
    trackedHashes.push(hashRateLimitKey('mobile', extraMobile))
    const sixthIp = await submitEnquiry(
      {
        name: 'IP Customer 6',
        mobile: extraMobile,
        place: 'KR Nagar',
        note: '',
        items: [{ productId: prod.id, size: '6 inch', qty: 1 }],
      },
      { ip: ip2 },
    )
    ok(
      '6th submit from same IP is blocked with friendly call message',
      !sixthIp.ok && /call us/i.test(sixthIp.formError),
    )
  } finally {
    for (const id of enqIds) {
      await payload.delete({ collection: 'enquiries', id, overrideAccess: true }).catch(() => {})
    }
    if (trackedHashes.length > 0) {
      await payload
        .delete({
          collection: 'enquiry-rate-limits',
          where: { keyHash: { in: trackedHashes } },
          overrideAccess: true,
        })
        .catch(() => {})
    }
    if (prodId) await payload.delete({ collection: 'products', id: prodId, overrideAccess: true }).catch(() => {})
    if (catId) await payload.delete({ collection: 'categories', id: catId, overrideAccess: true }).catch(() => {})
    console.log('cleanup: test spam protection data deleted')
  }

  process.exit(process.exitCode ?? 0)
}

run().catch((e) => {
  console.error(e)
  process.exit(1)
})
