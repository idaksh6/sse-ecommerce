import type { PublicSiteSettings } from './catalogue'
import { buildAbsoluteUrl, getSiteUrl } from './seo'
import type { Category, Media, Product } from '@/payload-types'

export function serializeJsonLd(data: unknown): string {
  return JSON.stringify(data).replace(/</g, '\\u003c')
}

function buildBreadcrumbNode(items: { name: string; path: string }[]) {
  return {
    '@type': 'BreadcrumbList',
    itemListElement: items.map((entry, idx) => ({
      '@type': 'ListItem',
      position: idx + 1,
      name: entry.name,
      item: buildAbsoluteUrl(entry.path),
    })),
  }
}

export function buildHomeJsonLd(settings: PublicSiteSettings) {
  const siteUrl = getSiteUrl()
  const orgId = `${siteUrl}/#organization`

  const orgNode = {
    '@type': 'Organization',
    '@id': orgId,
    name: settings.companyName,
    url: siteUrl,
    logo: buildAbsoluteUrl('/sse-logo.png'),
  }

  const yardNodes = settings.yards.map((yard) => ({
    '@type': ['HardwareStore', 'LocalBusiness'],
    name: `${settings.companyName} — ${yard.name}`,
    url: siteUrl,
    telephone: yard.phone,
    address: {
      '@type': 'PostalAddress',
      streetAddress: yard.address,
      addressCountry: 'IN',
    },
    ...(yard.timings ? { openingHours: yard.timings } : {}),
    ...(yard.mapLink ? { hasMap: yard.mapLink } : {}),
    parentOrganization: { '@id': orgId },
  }))

  return {
    '@context': 'https://schema.org',
    '@graph': [orgNode, ...yardNodes],
  }
}

export function buildCategoryJsonLd(category: Category, parentCategory?: Category | null) {
  const crumbs = [
    { name: 'Home', path: '/' },
    { name: 'Categories', path: '/categories' },
  ]
  if (parentCategory) {
    crumbs.push({ name: parentCategory.name, path: `/category/${parentCategory.slug}` })
  }
  crumbs.push({ name: category.name, path: `/category/${category.slug}` })

  return {
    '@context': 'https://schema.org',
    ...buildBreadcrumbNode(crumbs),
  }
}

function extractImageUrls(images: Product['images']): string[] {
  const urls: string[] = []
  for (const img of images ?? []) {
    if (typeof img !== 'object' || img === null) continue
    const media = img as Media
    const raw = media.sizes?.large?.url || media.sizes?.card?.url || media.url
    if (!raw) continue
    urls.push(/^https?:\/\//i.test(raw) ? raw : buildAbsoluteUrl(raw))
  }
  return urls.length > 0 ? urls : [buildAbsoluteUrl('/sse-logo.png')]
}

export function buildProductJsonLd(
  product: Product,
  category?: Category | null,
  parentCategory?: Category | null,
) {
  const productUrl = buildAbsoluteUrl(`/product/${product.slug}`)
  const availability = product.inStock
    ? 'https://schema.org/InStock'
    : 'https://schema.org/OutOfStock'

  const crumbs = [
    { name: 'Home', path: '/' },
    { name: 'Categories', path: '/categories' },
  ]
  if (parentCategory) {
    crumbs.push({ name: parentCategory.name, path: `/category/${parentCategory.slug}` })
  }
  if (category) {
    crumbs.push({ name: category.name, path: `/category/${category.slug}` })
  }
  crumbs.push({ name: product.name, path: `/product/${product.slug}` })

  const numericRates = (product.sizes ?? [])
    .map((s) => s.rate)
    .filter((r): r is number => typeof r === 'number' && Number.isFinite(r) && r >= 0)

  let offers: Record<string, unknown> | undefined
  if (!product.callForRate && numericRates.length > 0) {
    const lowPrice = Math.min(...numericRates)
    const highPrice = Math.max(...numericRates)
    offers =
      lowPrice === highPrice
        ? {
            '@type': 'Offer',
            priceCurrency: 'INR',
            price: lowPrice,
            availability,
            url: productUrl,
          }
        : {
            '@type': 'AggregateOffer',
            priceCurrency: 'INR',
            lowPrice,
            highPrice,
            offerCount: numericRates.length,
            availability,
            url: productUrl,
          }
  }

  const brandName =
    product.brand && typeof product.brand === 'object' ? product.brand.name : null

  const productNode: Record<string, unknown> = {
    '@type': 'Product',
    name: product.name,
    url: productUrl,
    description:
      product.meta?.description?.trim() || product.shortSpec?.trim() || product.name,
    image: extractImageUrls(product.images),
    ...(brandName ? { brand: { '@type': 'Brand', name: brandName } } : {}),
    ...(category ? { category: category.name } : {}),
    ...(offers ? { offers } : {}),
  }

  return {
    '@context': 'https://schema.org',
    '@graph': [buildBreadcrumbNode(crumbs), productNode],
  }
}
