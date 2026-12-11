import { getPayload, type Where } from 'payload'

import config from '@/payload.config'
import type { Brand, Category, Media, Product, SiteSetting } from '@/payload-types'

const PRODUCT_TAGS = [
  'borewell',
  'collar',
  'pvc',
  'gi',
  'ms',
  'plumbing',
  'fittings',
] as const

export type ProductSort = 'newest' | 'name' | 'featured'

export type ProductQueryOptions = {
  categorySlug?: string
  brandSlug?: string
  size?: string
  inStock?: boolean
  featured?: boolean
  search?: string
  sort?: ProductSort
  page?: number
  limit?: number
}

export type PaginatedProducts = {
  docs: Product[]
  totalDocs: number
  totalPages: number
  page: number
  limit: number
  hasNextPage: boolean
  hasPrevPage: boolean
}

export type PublicHeroSlide = {
  id?: string | null
  imageUrl: string
  imageAlt: string
  chip: string | null
  heading: string
  headingAccent: string | null
  subtitle: string | null
  primaryButtonLabel: string | null
  primaryButtonLink: string | null
  secondaryButtonLabel: string | null
  secondaryButtonLink: string | null
  trustBullets: string[]
}

export type PublicStripBanner = {
  imageUrl: string | null
  imageAlt: string | null
  chip: string | null
  heading: string | null
  buttonLabel: string | null
  buttonLink: string | null
}

export type PublicPvcBanner = {
  imageUrl: string | null
  imageAlt: string | null
  chip: string | null
  heading: string | null
  subtitle: string | null
  buttonLabel: string | null
  buttonLink: string | null
}

export type PublicSiteSettings = {
  companyName: string
  gstNumber: string | null
  topStripMessage: string | null
  showPriceTag: boolean
  yards: NonNullable<SiteSetting['yards']>
}

export type PublicYardSupportCta = {
  chip: string | null
  heading: string | null
  subtitle: string | null
}

export type PublicVisitYardsBanner = {
  imageUrl: string | null
  imageAlt: string | null
  locationLabel: string | null
  heading: string | null
  subtitle: string | null
}

export type PublicWhySseItem = {
  title: string
  description: string
  icon: string
}

export type PublicWhySse = {
  chip: string | null
  heading: string | null
  subtitle: string | null
  items: PublicWhySseItem[]
}

export type PublicAuthorizedBrandsContent = {
  heading: string | null
  subtitle: string | null
}

export type PublicSiteContent = {
  heroSlides: PublicHeroSlide[]
  stripBanner: PublicStripBanner | null
  pvcBanner: PublicPvcBanner | null
  yardSupportCta: PublicYardSupportCta | null
  visitYardsBanner: PublicVisitYardsBanner | null
  whySse: PublicWhySse | null
  authorizedBrands: PublicAuthorizedBrandsContent | null
}

const getClient = () => getPayload({ config })

const emptyPage = (page: number, limit: number): PaginatedProducts => ({
  docs: [],
  totalDocs: 0,
  totalPages: 0,
  page,
  limit,
  hasNextPage: false,
  hasPrevPage: false,
})

/** Lists all categories ordered by sortOrder then name. */
export async function listCategories(): Promise<Category[]> {
  const payload = await getClient()
  const res = await payload.find({
    collection: 'categories',
    sort: ['sortOrder', 'name'],
    limit: 200,
    depth: 1,
    overrideAccess: false,
  })
  return res.docs
}

/** Finds a single category by slug, or null if missing. */
export async function getCategoryBySlug(slug: string): Promise<Category | null> {
  const clean = slug.trim()
  if (!clean) return null
  const payload = await getClient()
  const res = await payload.find({
    collection: 'categories',
    where: { slug: { equals: clean } },
    limit: 1,
    depth: 1,
    overrideAccess: false,
  })
  return res.docs[0] ?? null
}

/** Lists brands, optionally filtered to authorized brands only. */
export async function listBrands(options?: { authorizedOnly?: boolean }): Promise<Brand[]> {
  const payload = await getClient()
  const res = await payload.find({
    collection: 'brands',
    where: options?.authorizedOnly ? { showInAuthorizedBrands: { equals: true } } : undefined,
    sort: 'name',
    limit: 200,
    depth: 1,
    overrideAccess: false,
  })
  return res.docs
}

/** Queries published products with category (including children), brand, size, stock, search, sort, and pagination. */
export async function queryProducts(
  options: ProductQueryOptions = {},
): Promise<PaginatedProducts> {
  const payload = await getClient()
  const page = Math.max(1, Math.floor(options.page ?? 1))
  const limit = Math.min(50, Math.max(1, Math.floor(options.limit ?? 12)))

  const conditions: Where[] = []

  if (options.categorySlug?.trim()) {
    const category = await getCategoryBySlug(options.categorySlug)
    if (!category) return emptyPage(page, limit)

    const children = await payload.find({
      collection: 'categories',
      where: { parent: { equals: category.id } },
      limit: 200,
      depth: 0,
      overrideAccess: false,
    })
    const categoryIds = [category.id, ...children.docs.map((c) => c.id)]
    conditions.push({ category: { in: categoryIds } })
  }

  if (options.brandSlug?.trim()) {
    const brandRes = await payload.find({
      collection: 'brands',
      where: { slug: { equals: options.brandSlug.trim() } },
      limit: 1,
      depth: 0,
      overrideAccess: false,
    })
    const brand = brandRes.docs[0]
    if (!brand) return emptyPage(page, limit)
    conditions.push({ brand: { equals: brand.id } })
  }

  if (options.size?.trim()) {
    conditions.push({ 'sizes.size': { like: options.size.trim() } })
  }

  if (typeof options.inStock === 'boolean') {
    conditions.push({ inStock: { equals: options.inStock } })
  }

  if (typeof options.featured === 'boolean') {
    conditions.push({ featured: { equals: options.featured } })
  }

  if (options.search?.trim()) {
    const q = options.search.trim()
    const qLower = q.toLowerCase()
    const matchedTags = PRODUCT_TAGS.filter(
      (tag) => tag.includes(qLower) || qLower.includes(tag),
    )

    const orClauses: Where[] = [
      { name: { like: q } },
      { shortSpec: { like: q } },
    ]
    if (matchedTags.length > 0) {
      orClauses.push({ tags: { in: matchedTags } })
    }
    conditions.push({ or: orClauses })
  }

  const sortMap: Record<ProductSort, string | string[]> = {
    newest: '-createdAt',
    name: 'name',
    featured: ['-featured', '-createdAt'],
  }
  const sort = sortMap[options.sort ?? 'newest'] ?? '-createdAt'

  const res = await payload.find({
    collection: 'products',
    where: conditions.length ? { and: conditions } : undefined,
    sort,
    page,
    limit,
    depth: 2,
    overrideAccess: false,
  })

  return {
    docs: res.docs,
    totalDocs: res.totalDocs,
    totalPages: res.totalPages,
    page: res.page ?? page,
    limit: res.limit,
    hasNextPage: res.hasNextPage,
    hasPrevPage: res.hasPrevPage,
  }
}

/** Finds a single published product by slug, or null if missing/draft. */
export async function getProductBySlug(slug: string): Promise<Product | null> {
  const clean = slug.trim()
  if (!clean) return null
  const payload = await getClient()
  const res = await payload.find({
    collection: 'products',
    where: { slug: { equals: clean } },
    limit: 1,
    depth: 2,
    overrideAccess: false,
  })
  return res.docs[0] ?? null
}

function resolveMediaUrl(rel: number | Media | null | undefined): { url: string | null; alt: string | null } {
  if (!rel || typeof rel !== 'object') return { url: null, alt: null }
  return {
    url: rel.sizes?.large?.url || rel.url || null,
    alt: rel.alt || null,
  }
}

/** Reads public Site Settings fields on the server (never exposes enquiryEmail). */
export async function getPublicSiteSettings(): Promise<PublicSiteSettings> {
  const payload = await getClient()
  const doc = await payload.findGlobal({
    slug: 'site-settings',
    overrideAccess: true,
  })

  return {
    companyName: doc.companyName || 'Sri Siddalingeshwara Enterprises',
    gstNumber: doc.gstNumber ?? null,
    topStripMessage: doc.topStripMessage ?? null,
    showPriceTag: doc.showPriceTag !== false,
    yards: doc.yards ?? [],
  }
}

/** Reads public Site Content (hero slides and promo banners) on the server. */
export async function getPublicSiteContent(): Promise<PublicSiteContent> {
  const payload = await getClient()
  const doc = await payload.findGlobal({
    slug: 'site-content',
    depth: 2,
    overrideAccess: true,
  })

  const heroSlides: PublicHeroSlide[] = (doc.heroSlides ?? [])
    .filter((slide) => slide.isActive !== false)
    .slice(0, 5)
    .map((slide): PublicHeroSlide | null => {
      const media = resolveMediaUrl(slide.image)
      if (!media.url) return null
      return {
        id: slide.id ?? null,
        imageUrl: media.url,
        imageAlt: media.alt || slide.heading,
        chip: slide.chip?.trim() || null,
        heading: slide.heading,
        headingAccent: slide.headingAccent?.trim() || null,
        subtitle: slide.subtitle?.trim() || null,
        primaryButtonLabel: slide.primaryButtonLabel?.trim() || null,
        primaryButtonLink: slide.primaryButtonLink?.trim() || null,
        secondaryButtonLabel: slide.secondaryButtonLabel?.trim() || null,
        secondaryButtonLink: slide.secondaryButtonLink?.trim() || null,
        trustBullets: (slide.trustBullets ?? [])
          .map((b) => b.label?.trim())
          .filter((l): l is string => Boolean(l))
          .slice(0, 3),
      }
    })
    .filter((s): s is PublicHeroSlide => s !== null)

  const stripMedia = resolveMediaUrl(doc.stripBanner?.image)
  const stripBanner: PublicStripBanner | null = doc.stripBanner
    ? {
        imageUrl: stripMedia.url,
        imageAlt: stripMedia.alt,
        chip: doc.stripBanner.chip?.trim() || null,
        heading: doc.stripBanner.heading?.trim() || null,
        buttonLabel: doc.stripBanner.buttonLabel?.trim() || null,
        buttonLink: doc.stripBanner.buttonLink?.trim() || null,
      }
    : null

  const pvcMedia = resolveMediaUrl(doc.pvcBanner?.image)
  const pvcBanner: PublicPvcBanner | null = doc.pvcBanner
    ? {
        imageUrl: pvcMedia.url,
        imageAlt: pvcMedia.alt,
        chip: doc.pvcBanner.chip?.trim() || null,
        heading: doc.pvcBanner.heading?.trim() || null,
        subtitle: doc.pvcBanner.subtitle?.trim() || null,
        buttonLabel: doc.pvcBanner.buttonLabel?.trim() || null,
        buttonLink: doc.pvcBanner.buttonLink?.trim() || null,
      }
    : null

  const visitYardsMedia = resolveMediaUrl(doc.visitYardsBanner?.image)
  const visitYardsBanner: PublicVisitYardsBanner | null = doc.visitYardsBanner
    ? {
        imageUrl: visitYardsMedia.url,
        imageAlt: visitYardsMedia.alt,
        locationLabel: doc.visitYardsBanner.locationLabel?.trim() || null,
        heading: doc.visitYardsBanner.heading?.trim() || null,
        subtitle: doc.visitYardsBanner.subtitle?.trim() || null,
      }
    : null

  const yardSupportCta: PublicYardSupportCta | null = doc.yardSupportCta
    ? {
        chip: doc.yardSupportCta.chip?.trim() || null,
        heading: doc.yardSupportCta.heading?.trim() || null,
        subtitle: doc.yardSupportCta.subtitle?.trim() || null,
      }
    : null

  const whySse: PublicWhySse | null = doc.whySse
    ? {
        chip: doc.whySse.chip?.trim() || null,
        heading: doc.whySse.heading?.trim() || null,
        subtitle: doc.whySse.subtitle?.trim() || null,
        items: (doc.whySse.items ?? [])
          .filter((item) => Boolean(item.title?.trim() && item.description?.trim()))
          .slice(0, 4)
          .map((item) => ({
            title: item.title.trim(),
            description: item.description.trim(),
            icon: item.icon || 'verified',
          })),
      }
    : null

  const authorizedBrands: PublicAuthorizedBrandsContent | null = doc.authorizedBrands
    ? {
        heading: doc.authorizedBrands.heading?.trim() || null,
        subtitle: doc.authorizedBrands.subtitle?.trim() || null,
      }
    : null

  return {
    heroSlides,
    stripBanner,
    pvcBanner,
    yardSupportCta,
    visitYardsBanner,
    whySse,
    authorizedBrands,
  }
}
