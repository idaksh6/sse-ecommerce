import { renderToStaticMarkup } from 'react-dom/server'
import { getPayload } from 'payload'

import config from '../src/payload.config'
import { EnquiryDashboardWidget } from '../src/components/admin/EnquiryDashboardWidget'
import { getEnquiryDashboardSummary } from '../src/lib/admin-dashboard'

const ok = (label: string, pass: boolean) => {
  console.log(`${pass ? 'PASS' : 'FAIL'}  ${label}`)
  if (!pass) process.exitCode = 1
}

const run = async () => {
  const payload = await getPayload({ config })
  const suffix = Date.now()
  const mobile = `9${String(suffix).slice(-9)}`
  let catId: number | null = null
  let prodId: number | null = null
  let enqId: number | null = null

  try {
    const before = await getEnquiryDashboardSummary(payload)

    const cat = await payload.create({
      collection: 'categories',
      data: { name: `DashCat ${suffix}` } as never,
      overrideAccess: true,
    })
    catId = cat.id

    const prod = await payload.create({
      collection: 'products',
      data: {
        name: `DashPipe ${suffix}`,
        category: cat.id,
        _status: 'published',
        callForRate: false,
        sizes: [{ size: '6 inch', rate: 800, unit: 'per metre' }],
      } as never,
      overrideAccess: true,
    })
    prodId = prod.id

    const enq = await payload.create({
      collection: 'enquiries',
      data: {
        name: `DashCustomer ${suffix}`,
        mobile,
        place: 'Mysore',
        source: 'cart',
        status: 'new',
        items: [
          { product: prod.id, productName: prod.name, size: '6 inch', qty: 3, unit: 'per metre', rate: 800 },
        ],
      } as never,
      overrideAccess: true,
    })
    enqId = enq.id

    const afterNew = await getEnquiryDashboardSummary(payload)
    ok(
      'newTodayCount and stillNewCount increment when a New enquiry is added',
      afterNew.newTodayCount === before.newTodayCount + 1 &&
        afterNew.stillNewCount === before.stillNewCount + 1 &&
        afterNew.recentEnquiries[0]?.id === enq.id,
    )

    const widgetHtml = renderToStaticMarkup(await EnquiryDashboardWidget({ payload }))
    ok(
      'dashboard widget renders recent enquiry and quick links',
      widgetHtml.includes(`DashCustomer ${suffix}`) &&
        widgetHtml.includes(mobile) &&
        widgetHtml.includes('/admin/collections/products/create') &&
        widgetHtml.includes('/admin/collections/enquiries') &&
        widgetHtml.includes('/admin/globals/site-settings'),
    )

    await payload.update({
      collection: 'enquiries',
      id: enq.id,
      data: { status: 'called' },
      overrideAccess: true,
    })

    const afterCalled = await getEnquiryDashboardSummary(payload)
    ok(
      'stillNewCount drops after enquiry moves from New to Called',
      afterCalled.newTodayCount === before.newTodayCount + 1 &&
        afterCalled.stillNewCount === before.stillNewCount,
    )
  } finally {
    if (enqId) await payload.delete({ collection: 'enquiries', id: enqId, overrideAccess: true }).catch(() => {})
    if (prodId) await payload.delete({ collection: 'products', id: prodId, overrideAccess: true }).catch(() => {})
    if (catId) await payload.delete({ collection: 'categories', id: catId, overrideAccess: true }).catch(() => {})
    console.log('cleanup: test dashboard widget data deleted')
  }

  process.exit(process.exitCode ?? 0)
}

run().catch((e) => {
  console.error(e)
  process.exit(1)
})
