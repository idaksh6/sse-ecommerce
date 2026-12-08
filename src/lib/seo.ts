import type { Metadata } from 'next'

import type { Category, Media, Product } from '@/payload-types'

const DEFAULT_DESCRIPTION =
  'Trusted supplier of borewell casing pipes, MS & GI collars, PVC pipes, and plumbing essentials — Sri Siddalingeshwara Enterprises (SSE Hardware).'

export function getSiteUrl(): string {
  const configured = process.env.NEXT_PUBLIC_SITE_URL?.trim()
  if (configured) return configured.replace(/\/+$/, '')

  const prodVercel = process.env.VERCEL_PROJECT_PRODUCTION_URL?.trim()
  if (prodVercel) {
    return `https://${prodVercel.replace(/^https?:\/\//, '').replace(/\/+$/, '')}`
  }

  const previewVercel = process.env.VERCEL_URL?.trim()
  if (previewVercel) {
    return `https://${previewVercel.replace(/^https?:\/\//, '').replace(/\/+$/, '')}`
  }

  return 'http://localhost:3000'
}

export function buildAbsoluteUrl(pathname: string): string {
  const base = getSiteUrl()
  const cleanPath = pathname.startsWith('/') ? pathname : `/${pathname}`
  return `${base}${cleanPath}`
}

function mediaUrl(doc: number | Media | null | undefined): string | null {
  if (!doc || typeof doc !== 'object') return null
  const rel = doc.sizes?.card?.url || doc.url
  if (!rel) return null
  if (/^https?:\/\//i.test(rel)) return rel
  return buildAbsoluteUrl(rel)
}

function resolveOgImage(
  primary: number | Media | null | undefined,
  fallback: number | Media | null | undefined,
  alt: string,
) {
  const url = mediaUrl(primary) || mediaUrl(fallback) || buildAbsoluteUrl('/sse-logo.png')
  return [{ url, alt }]
}

export function buildCategoryMetadata(category: Category): Metadata {
  const title = category.meta?.title?.trim() || `${category.name} | SSE Hardware`
  const description =
    category.meta?.description?.trim() ||
    `Browse ${category.name} borewell pipes, collars, and plumbing supplies at SSE Hardware.`
  const canonical = buildAbsoluteUrl(`/category/${category.slug}`)
  const images = resolveOgImage(category.meta?.image, category.image, category.name)

  return {
    title,
    description,
    alternates: { canonical },
    openGraph: {
      title,
      description,
      url: canonical,
      type: 'website',
      images,
    },
  }
}

export function buildProductMetadata(product: Product): Metadata {
  const title = product.meta?.title?.trim() || `${product.name} | SSE Hardware`
  const description =
    product.meta?.description?.trim() ||
    product.shortSpec?.trim() ||
    `Enquire for ${product.name} at SSE Hardware (Sri Siddalingeshwara Enterprises).`
  const canonical = buildAbsoluteUrl(`/product/${product.slug}`)
  const firstImage = Array.isArray(product.images) ? product.images[0] : null
  const images = resolveOgImage(product.meta?.image, firstImage, product.name)

  return {
    title,
    description,
    alternates: { canonical },
    openGraph: {
      title,
      description,
      url: canonical,
      type: 'website',
      images,
    },
  }
}

export function buildSearchMetadata(query?: string): Metadata {
  const clean = query?.trim()
  const title = clean ? `Search: ${clean} | SSE Hardware` : 'Search Products | SSE Hardware'
  const description = DEFAULT_DESCRIPTION
  const canonical = buildAbsoluteUrl('/search')

  return {
    title,
    description,
    alternates: { canonical },
    robots: {
      index: false,
      follow: true,
    },
  }
}
