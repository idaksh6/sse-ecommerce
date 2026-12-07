import { getPayload } from 'payload'

import config from '../src/payload.config'
import { buildEnquiryEmailContent } from '../src/lib/enquiry-email'
import { submitEnquiry } from '../src/lib/enquiry-server'
import { hashRateLimitKey } from '../src/lib/rate-limit'

const ok = (label: string, pass: boolean) => {
  console.log(`${pass ? 'PASS' : 'FAIL'}  ${label}`)
  if (!pass) process.exitCode = 1
}

const run = async () => {
  const payload = await getPayload({ config })
  const suffix = Date.now()
  const mobile = `9${String(suffix).slice(-9)}`
  const ip = `203.0.113.${(suffix % 200) + 1}`
  const enqIds: number[] = []
  let catId: number | null = null
  let prodId: number | null = null

  const previousSettings = await payload.findGlobal({ slug: 'site-settings', overrideAccess: true })
  const originalSendEmail = payload.sendEmail.bind(payload)
  const originalConsoleError = console.error

  try {
    const cat = await payload.create({
      collection: 'categories',
      data: { name: `EmailCat ${suffix}` } as never,
      overrideAccess: true,
    })
    catId = cat.id

    const prod = await payload.create({
      collection: 'products',
      data: {
        name: `EmailPipe ${suffix}`,
        category: cat.id,
        _status: 'published',
        callForRate: false,
        sizes: [{ size: '6 inch', rate: 890, unit: 'per metre' }],
      } as never,
      overrideAccess: true,
    })
    prodId = prod.id

    // HTML escaping + admin link check
    const sampleContent = buildEnquiryEmailContent({
      id: 42,
      referenceCode: 'SSE-20261207-TEST',
      name: 'Ravi <script>alert(1)</script>',
      mobile: '9876543210',
      place: 'Mysore',
      note: 'Urgent & <important>',
      source: 'cart',
      status: 'new',
      items: [{ productName: 'MS Pipe', size: '6 inch', qty: 3, unit: 'per metre', rate: 890 }],
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    })
    ok(
      'email escapes HTML and includes admin URL and item table',
      !sampleContent.html.includes('<script>') &&
        sampleContent.html.includes('&lt;script&gt;') &&
        sampleContent.html.includes('/admin/collections/enquiries/42') &&
        sampleContent.html.includes('MS Pipe'),
    )

    // Configure Site Settings enquiryEmail for live send test
    await payload.updateGlobal({
      slug: 'site-settings',
      data: { enquiryEmail: 'alerts@sse-test.example.com' },
      overrideAccess: true,
    })

    // 1) Normal send: capture email while still invoking Payload's dev console logger
    let capturedTo: unknown = null
    let capturedSubject = ''
    payload.sendEmail = async (message) => {
      capturedTo = message.to
      capturedSubject = message.subject ?? ''
      return originalSendEmail(message)
    }

    const res1 = await submitEnquiry(
      {
        name: 'Mahesh',
        mobile,
        place: 'KR Nagar',
        note: 'Need quote today',
        items: [{ productId: prod.id, size: '6 inch', qty: 5 }],
      },
      { ip },
    )
    if (res1.ok) enqIds.push(res1.enquiryId)

    ok(
      'valid enquiry triggers email to Site Settings address',
      res1.ok &&
        capturedTo === 'alerts@sse-test.example.com' &&
        capturedSubject.includes(res1.ok ? res1.referenceCode : ''),
    )

    // 2) Deliberately broken email: enquiry is still saved and error is logged
    let loggedError = false
    console.error = (...args: unknown[]) => {
      if (String(args[0]).includes('[enquiry-email]')) loggedError = true
      originalConsoleError(...args)
    }
    payload.sendEmail = async () => {
      throw new Error('Simulated email outage')
    }

    const res2 = await submitEnquiry(
      {
        name: 'Kiran',
        mobile,
        place: 'Mandya',
        note: '',
        items: [{ productId: prod.id, size: '6 inch', qty: 2 }],
      },
      { ip },
    )
    if (res2.ok) enqIds.push(res2.enquiryId)

    const savedInDb = res2.ok
      ? await payload.findByID({ collection: 'enquiries', id: res2.enquiryId, overrideAccess: true })
      : null

    ok(
      'broken email logs error but enquiry still saves and succeeds',
      res2.ok && Boolean(savedInDb?.id) && loggedError,
    )
  } finally {
    payload.sendEmail = originalSendEmail
    console.error = originalConsoleError

    await payload
      .updateGlobal({
        slug: 'site-settings',
        data: { enquiryEmail: previousSettings.enquiryEmail ?? null },
        overrideAccess: true,
      })
      .catch(() => {})

    for (const id of enqIds) {
      await payload.delete({ collection: 'enquiries', id, overrideAccess: true }).catch(() => {})
    }
    await payload
      .delete({
        collection: 'enquiry-rate-limits',
        where: {
          keyHash: {
            in: [hashRateLimitKey('mobile', mobile), hashRateLimitKey('ip', ip)],
          },
        },
        overrideAccess: true,
      })
      .catch(() => {})
    if (prodId) await payload.delete({ collection: 'products', id: prodId, overrideAccess: true }).catch(() => {})
    if (catId) await payload.delete({ collection: 'categories', id: catId, overrideAccess: true }).catch(() => {})
    console.log('cleanup: test enquiry email data deleted')
  }

  process.exit(process.exitCode ?? 0)
}

run().catch((e) => {
  console.error(e)
  process.exit(1)
})
