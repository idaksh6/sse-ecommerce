import { getPayload } from 'payload'

import config from '../src/payload.config'
import robots from '../src/app/robots'
import sitemap from '../src/app/sitemap'

const ok = (label: string, pass: boolean) => {
  console.log(`${pass ? 'PASS' : 'FAIL'}  ${label}`)
  if (!pass) process.exitCode = 1
}

const run = async () => {
  const payload = await getPayload({ config })
  const suffix = Date.now()
  let catId: number | null = null
  const prodIds: number[] = []

  try {
    const cat = await payload.create({
      collection: 'categories',
      data: { name: `MapCat ${suffix}` } as never,
      overrideAccess: true,
    })
    catId = cat.id

    const pubProd = await payload.create({
      collection: 'products',
      data: {
        name: `MapPubPipe ${suffix}`,
        category: cat.id,
        _status: 'published',
        callForRate: false,
        sizes: [{ size: '6 inch', rate: 800, unit: 'per metre' }],
      } as never,
      overrideAccess: true,
    })
    prodIds.push(pubProd.id)

    const draftProd = await payload.create({
      collection: 'products',
      data: {
        name: `MapDraftPipe ${suffix}`,
        category: cat.id,
        _status: 'draft',
        callForRate: false,
        sizes: [{ size: '6 inch', rate: 800, unit: 'per metre' }],
      } as never,
      overrideAccess: true,
    })
    prodIds.push(draftProd.id)

    const entries = await sitemap()
    const urls = entries.map((e) => e.url)
    ok('sitemap includes home and /categories', urls.some((u) => u.endsWith('/')) && urls.some((u) => u.endsWith('/categories')))
    ok('sitemap includes category URL', urls.some((u) => u.endsWith(`/category/${cat.slug}`)))
    ok(
      'sitemap includes published product and excludes draft product',
      urls.some((u) => u.endsWith(`/product/${pubProd.slug}`)) &&
        !urls.some((u) => u.endsWith(`/product/${draftProd.slug}`)),
    )
    ok(
      'sitemap entries include lastModified Date',
      entries.every((e) => e.lastModified instanceof Date),
    )

    const robotsConfig = robots()
    const rule = Array.isArray(robotsConfig.rules) ? robotsConfig.rules[0] : robotsConfig.rules
    const disallow = Array.isArray(rule.disallow) ? rule.disallow : []
    ok(
      'robots blocks /admin, /api, /cart, /thank-you and points to sitemap.xml',
      ['/admin', '/api', '/cart', '/thank-you'].every((p) => disallow.includes(p)) &&
        String(robotsConfig.sitemap).endsWith('/sitemap.xml'),
    )
  } finally {
    for (const id of prodIds) {
      await payload.delete({ collection: 'products', id, overrideAccess: true }).catch(() => {})
    }
    if (catId) await payload.delete({ collection: 'categories', id: catId, overrideAccess: true }).catch(() => {})
    console.log('cleanup: test sitemap data deleted')
  }

  process.exit(process.exitCode ?? 0)
}

run().catch((e) => {
  console.error(e)
  process.exit(1)
})
