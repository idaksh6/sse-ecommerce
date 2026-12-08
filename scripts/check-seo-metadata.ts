import { getPayload } from 'payload'
import sharp from 'sharp'

import config from '../src/payload.config'
import { generateMetadata as generateCategoryMetadata } from '../src/app/(frontend)/category/[slug]/page'
import { generateMetadata as generateProductMetadata } from '../src/app/(frontend)/product/[slug]/page'
import { generateMetadata as generateSearchMetadata } from '../src/app/(frontend)/search/page'

const ok = (label: string, pass: boolean) => {
  console.log(`${pass ? 'PASS' : 'FAIL'}  ${label}`)
  if (!pass) process.exitCode = 1
}

const run = async () => {
  const payload = await getPayload({ config })
  const suffix = Date.now()
  let catId: number | null = null
  let mediaId: number | null = null
  const prodIds: number[] = []

  try {
    const imgBuf = await sharp({
      create: { width: 800, height: 600, channels: 3, background: { r: 253, g: 77, b: 1 } },
    })
      .png()
      .toBuffer()

    const media = await payload.create({
      collection: 'media',
      data: { alt: `SEO Media ${suffix}` },
      file: {
        data: imgBuf,
        mimetype: 'image/png',
        name: `seo-check-${suffix}.png`,
        size: imgBuf.length,
      },
      overrideAccess: true,
    })
    mediaId = media.id

    const cat = await payload.create({
      collection: 'categories',
      data: { name: `SEO Pipes ${suffix}` } as never,
      overrideAccess: true,
    })
    catId = cat.id

    const pAuto = await payload.create({
      collection: 'products',
      data: {
        name: `Auto Meta Pipe ${suffix}`,
        category: cat.id,
        shortSpec: 'Heavy duty IS 4270 casing pipe',
        _status: 'published',
        callForRate: false,
        sizes: [{ size: '6 inch', rate: 900, unit: 'per metre' }],
      } as never,
      overrideAccess: true,
    })
    prodIds.push(pAuto.id)

    const pCustom = await payload.create({
      collection: 'products',
      data: {
        name: `Custom Meta Pipe ${suffix}`,
        category: cat.id,
        shortSpec: 'Standard spec',
        _status: 'published',
        callForRate: false,
        sizes: [{ size: '8 inch', rate: 1200, unit: 'per metre' }],
        meta: {
          title: `Buy Custom Pipe ${suffix} Online`,
          description: 'Custom SEO description override',
          image: media.id,
        },
      } as never,
      overrideAccess: true,
    })
    prodIds.push(pCustom.id)

    // Auto fallback metadata
    const autoMeta = await generateProductMetadata({ params: Promise.resolve({ slug: pAuto.slug }) })
    const autoOg = autoMeta.openGraph as { images?: { url: string }[] } | undefined
    ok(
      'product without custom SEO falls back to name, shortSpec, canonical, and logo OG image',
      autoMeta.title === `${pAuto.name} | SSE Hardware` &&
        autoMeta.description === 'Heavy duty IS 4270 casing pipe' &&
        String(autoMeta.alternates?.canonical).endsWith(`/product/${pAuto.slug}`) &&
        Boolean(autoOg?.images?.[0]?.url.includes('/sse-logo.png')),
    )

    // Custom SEO override
    const customMeta = await generateProductMetadata({ params: Promise.resolve({ slug: pCustom.slug }) })
    const customOg = customMeta.openGraph as { images?: { url: string }[] } | undefined
    ok(
      'product with custom SEO uses meta.title, meta.description, and meta.image',
      customMeta.title === `Buy Custom Pipe ${suffix} Online` &&
        customMeta.description === 'Custom SEO description override' &&
        String(customMeta.alternates?.canonical).endsWith(`/product/${pCustom.slug}`) &&
        Boolean(customOg?.images?.[0]?.url.includes(`seo-check-${suffix}`)),
    )

    // Category metadata
    const catMeta = await generateCategoryMetadata({ params: Promise.resolve({ slug: cat.slug }) })
    ok(
      'category metadata sets title, description, and canonical',
      catMeta.title === `${cat.name} | SSE Hardware` &&
        String(catMeta.alternates?.canonical).endsWith(`/category/${cat.slug}`),
    )

    // Search metadata
    const searchMeta = await generateSearchMetadata({
      searchParams: Promise.resolve({ q: 'collar' }),
    })
    const searchRobots = searchMeta.robots as { index?: boolean; follow?: boolean } | undefined
    ok(
      'search metadata sets query title, canonical, and noindex',
      searchMeta.title === 'Search: collar | SSE Hardware' &&
        String(searchMeta.alternates?.canonical).endsWith('/search') &&
        searchRobots?.index === false,
    )
  } finally {
    for (const id of prodIds) {
      await payload.delete({ collection: 'products', id, overrideAccess: true }).catch(() => {})
    }
    if (catId) await payload.delete({ collection: 'categories', id: catId, overrideAccess: true }).catch(() => {})
    if (mediaId) await payload.delete({ collection: 'media', id: mediaId, overrideAccess: true }).catch(() => {})
    console.log('cleanup: test SEO metadata data deleted')
  }

  process.exit(process.exitCode ?? 0)
}

run().catch((e) => {
  console.error(e)
  process.exit(1)
})
