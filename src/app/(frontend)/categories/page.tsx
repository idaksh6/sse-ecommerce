import type { Metadata } from 'next'
import Link from 'next/link'
import React from 'react'

import { listCategories } from '@/lib/catalogue'
import { buildAbsoluteUrl } from '@/lib/seo'
import type { Category, Media } from '@/payload-types'

export const dynamic = 'force-dynamic'

export function generateMetadata(): Metadata {
  const canonical = buildAbsoluteUrl('/categories')
  return {
    title: 'Product Categories | SSE Hardware',
    description: 'Browse all borewell, MS & GI collar, PVC pipe, and plumbing categories.',
    alternates: { canonical },
    openGraph: {
      title: 'Product Categories | SSE Hardware',
      description: 'Browse all borewell, MS & GI collar, PVC pipe, and plumbing categories.',
      url: canonical,
      type: 'website',
    },
  }
}

const FALLBACK_IMAGES: Array<{ match: string; src: string }> = [
  { match: 'ms-casing', src: '/images/cat-ms-casing.jpg' },
  { match: 'gi-casing', src: '/images/cat-gi-casing.jpg' },
  { match: 'collar', src: '/images/cat-collars.jpg' },
  { match: 'pvc', src: '/images/cat-pvc.jpg' },
  { match: 'fitting', src: '/images/cat-fittings.jpg' },
  { match: 'essential', src: '/images/cat-essentials.jpg' },
]

function getCategoryImage(cat: Category): string {
  const media = typeof cat.image === 'object' && cat.image !== null ? (cat.image as Media) : null
  if (media?.sizes?.card?.url || media?.url) {
    return media.sizes?.card?.url || media.url || '/images/cat-essentials.jpg'
  }
  const haystack = `${cat.slug} ${cat.name}`.toLowerCase()
  return (
    FALLBACK_IMAGES.find((entry) => haystack.includes(entry.match))?.src ??
    '/images/cat-essentials.jpg'
  )
}

export default async function CategoriesPage() {
  const categories = await listCategories()
  const topLevel = categories.filter((c) => !c.parent)
  const childrenByParent = new Map<number, typeof categories>()

  for (const cat of categories) {
    if (!cat.parent) continue
    const parentId = typeof cat.parent === 'object' ? cat.parent.id : cat.parent
    const list = childrenByParent.get(parentId) ?? []
    list.push(cat)
    childrenByParent.set(parentId, list)
  }

  return (
    <>
      <section className="inner-hero">
        <div className="container">
          <nav className="breadcrumbs" aria-label="Breadcrumb">
            <Link href="/">Home</Link>
            <span aria-hidden="true">/</span>
            <span>Categories</span>
          </nav>
          <h1>Categories</h1>
          <p className="inner-hero-sub">
            Explore borewell casing pipes, threaded MS &amp; GI collars, rigid PVC lines, and
            site fittings stocked across our yards.
          </p>
        </div>
      </section>

      <section className="section section--cream">
        <div className="container">
          {topLevel.length === 0 ? (
            <div className="empty-state">
              <p>No categories added yet.</p>
              <Link className="btn btn-white btn-sm" href="/">
                Back to Home
              </Link>
            </div>
          ) : (
            <div className="categories-hub-grid">
              {topLevel.map((cat) => {
                const children = childrenByParent.get(cat.id) ?? []
                const imgSrc = getCategoryImage(cat)
                return (
                  <article className="category-hub-card" key={cat.id}>
                    <Link className="cat-media" href={`/category/${cat.slug}`}>
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img src={imgSrc} width={800} height={600} alt={cat.name} loading="lazy" />
                    </Link>
                    <div className="category-hub-body">
                      <h2>
                        <Link href={`/category/${cat.slug}`}>{cat.name}</Link>
                      </h2>
                      {children.length > 0 ? (
                        <div className="category-hub-children">
                          {children.map((child) => (
                            <Link
                              className="pill-link"
                              href={`/category/${child.slug}`}
                              key={child.id}
                            >
                              {child.name}
                            </Link>
                          ))}
                        </div>
                      ) : null}
                      <div style={{ marginTop: 'auto' }}>
                        <Link className="btn btn-orange btn-sm" href={`/category/${cat.slug}`}>
                          View products
                        </Link>
                      </div>
                    </div>
                  </article>
                )
              })}
            </div>
          )}
        </div>
      </section>
    </>
  )
}
