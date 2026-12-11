import React from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { AppRouterContext, type AppRouterInstance } from 'next/dist/shared/lib/app-router-context.shared-runtime'
import { getPayload } from 'payload'

import config from '../src/payload.config'
import { CartProvider } from '../src/components/cart/CartProvider'
import HomePage from '../src/app/(frontend)/page'
import CategoryPage from '../src/app/(frontend)/category/[slug]/page'
import ProductPage from '../src/app/(frontend)/product/[slug]/page'
import {
  buildCategoryJsonLd,
  buildHomeJsonLd,
  buildProductJsonLd,
  serializeJsonLd,
} from '../src/lib/jsonld'

const ok = (label: string, pass: boolean) => {
  console.log(`${pass ? 'PASS' : 'FAIL'}  ${label}`)
  if (!pass) process.exitCode = 1
}

const run = async () => {
  // Unit schema checks
  const homeLd = buildHomeJsonLd({
    companyName: 'Sri Siddalingeshwara Enterprises',
    gstNumber: null,
    topStripMessage: null,
    showPriceTag: true,
    yards: [
      {
        name: 'KR Nagar Yard',
        address: 'Main Road, KR Nagar',
        phone: '9449775846',
        timings: 'Mon-Sat 9am-7pm',
        mapLink: 'https://maps.google.com/?q=KR+Nagar',
      },
    ],
  })
  ok(
    'home JSON-LD contains Organization and yard LocalBusiness',
    homeLd['@graph'].some((n) => n['@type'] === 'Organization') &&
      homeLd['@graph'].some(
        (n) => Array.isArray(n['@type']) && n['@type'].includes('LocalBusiness'),
      ),
  )

  const xssSafe = serializeJsonLd({ name: '</script><script>alert(1)</script>' })
  ok('serializeJsonLd escapes < to prevent script injection', !xssSafe.includes('</script>'))

  // Live DB + page rendering checks
  const payload = await getPayload({ config })
  const suffix = Date.now()
  let parentId: number | null = null
  let childId: number | null = null
  const prodIds: number[] = []

  try {
    const parent = await payload.create({
      collection: 'categories',
      data: { name: `LdParent ${suffix}` } as never,
      overrideAccess: true,
    })
    parentId = parent.id

    const child = await payload.create({
      collection: 'categories',
      data: { name: `LdChild ${suffix}`, parent: parent.id } as never,
      overrideAccess: true,
    })
    childId = child.id

    const pPriced = await payload.create({
      collection: 'products',
      data: {
        name: `LdPriced ${suffix}`,
        category: child.id,
        shortSpec: 'Priced multi-size pipe',
        _status: 'published',
        inStock: true,
        callForRate: false,
        sizes: [
          { size: '5 inch', rate: 700, unit: 'per metre' },
          { size: '6 inch', rate: 950, unit: 'per metre' },
        ],
      } as never,
      overrideAccess: true,
    })
    prodIds.push(pPriced.id)

    const pCall = await payload.create({
      collection: 'products',
      data: {
        name: `LdCall ${suffix}`,
        category: child.id,
        shortSpec: 'Call for rate collar',
        _status: 'published',
        inStock: true,
        callForRate: true,
        sizes: [{ size: '6 inch', unit: 'per piece' }],
      } as never,
      overrideAccess: true,
    })
    prodIds.push(pCall.id)

    const catLd = buildCategoryJsonLd(child, parent)
    ok(
      'category JSON-LD builds nested BreadcrumbList',
      catLd['@type'] === 'BreadcrumbList' && catLd.itemListElement.length === 4,
    )

    const pricedLd = buildProductJsonLd(pPriced, child, parent)
    const pricedNode = pricedLd['@graph'][1] as { offers?: { '@type'?: string; lowPrice?: number; highPrice?: number; priceCurrency?: string } }
    ok(
      'priced multi-rate product emits AggregateOffer in INR',
      pricedNode.offers?.['@type'] === 'AggregateOffer' &&
        pricedNode.offers.priceCurrency === 'INR' &&
        pricedNode.offers.lowPrice === 700 &&
        pricedNode.offers.highPrice === 950,
    )

    const callLd = buildProductJsonLd(pCall, child, parent)
    const callNode = callLd['@graph'][1] as { offers?: unknown }
    ok('call-for-rate product omits offers completely', callNode.offers === undefined)

    // Render actual pages and verify <script type="application/ld+json">
    const homeHtml = renderToStaticMarkup(await HomePage())
    const catHtml = renderToStaticMarkup(
      await CategoryPage({
        params: Promise.resolve({ slug: child.slug }),
        searchParams: Promise.resolve({}),
      }),
    )
    const stubRouter = {
      back: () => {},
      forward: () => {},
      refresh: () => {},
      push: () => {},
      replace: () => {},
      prefetch: () => {},
    } as unknown as AppRouterInstance
    const prodTree = await ProductPage({ params: Promise.resolve({ slug: pCall.slug }) })
    const prodHtml = renderToStaticMarkup(
      React.createElement(
        AppRouterContext.Provider,
        { value: stubRouter },
        React.createElement(CartProvider, null, prodTree),
      ),
    )

    ok(
      'home, category, and product pages embed application/ld+json script tags',
      homeHtml.includes('application/ld+json') &&
        catHtml.includes('application/ld+json') &&
        catHtml.includes('BreadcrumbList') &&
        prodHtml.includes('application/ld+json') &&
        prodHtml.includes(pCall.name),
    )
  } finally {
    for (const id of prodIds) {
      await payload.delete({ collection: 'products', id, overrideAccess: true }).catch(() => {})
    }
    if (childId) await payload.delete({ collection: 'categories', id: childId, overrideAccess: true }).catch(() => {})
    if (parentId) await payload.delete({ collection: 'categories', id: parentId, overrideAccess: true }).catch(() => {})
    console.log('cleanup: test jsonld data deleted')
  }

  process.exit(process.exitCode ?? 0)
}

run().catch((e) => {
  console.error(e)
  process.exit(1)
})
