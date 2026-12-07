import { getPayload, type Where } from 'payload'

import config from '@/payload.config'
import type { Brand, Category, Product, SiteSetting } from '@/payload-types'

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

export type PublicSiteSettings = {
  companyName: string
  gstNumber: string | null
  topStripMessage: string | null
  yards: NonNullable<SiteSetting['yards']>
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
    yards: doc.yards ?? [],
  }
}
