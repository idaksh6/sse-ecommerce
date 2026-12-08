import type { MetadataRoute } from 'next'

import { listCategories, queryProducts } from '@/lib/catalogue'
import { buildAbsoluteUrl } from '@/lib/seo'
import type { Product } from '@/payload-types'

export const dynamic = 'force-dynamic'

async function getAllPublishedProducts(): Promise<Product[]> {
  const all: Product[] = []
  let page = 1
  let hasNext = true

  while (hasNext) {
    const res = await queryProducts({ page, limit: 50, sort: 'newest' })
    all.push(...res.docs)
    hasNext = res.hasNextPage
    page += 1
  }

  return all
}

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [categories, products] = await Promise.all([
    listCategories(),
    getAllPublishedProducts(),
  ])

  const entries: MetadataRoute.Sitemap = [
    {
      url: buildAbsoluteUrl('/'),
      lastModified: new Date(),
      changeFrequency: 'weekly',
      priority: 1,
    },
    {
      url: buildAbsoluteUrl('/categories'),
      lastModified: new Date(),
      changeFrequency: 'weekly',
      priority: 0.8,
    },
  ]

  for (const category of categories) {
    entries.push({
      url: buildAbsoluteUrl(`/category/${category.slug}`),
      lastModified: new Date(category.updatedAt),
      changeFrequency: 'weekly',
      priority: 0.7,
    })
  }

  for (const product of products) {
    entries.push({
      url: buildAbsoluteUrl(`/product/${product.slug}`),
      lastModified: new Date(product.updatedAt),
      changeFrequency: 'weekly',
      priority: 0.8,
    })
  }

  return entries
}
