import type { Metadata } from 'next'
import Link from 'next/link'
import React from 'react'

import { CategorySidebar } from '@/components/catalogue/CategorySidebar'
import { ProductList } from '@/components/catalogue/ProductList'
import {
  getPublicSiteSettings,
  listBrands,
  listCategories,
  queryProducts,
} from '@/lib/catalogue'
import { parseProductFilterParams, type RawSearchParams } from '@/lib/search-params'
import { buildAbsoluteUrl } from '@/lib/seo'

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

type PageProps = {
  searchParams?: Promise<RawSearchParams>
}

export default async function CategoriesPage({ searchParams }: PageProps = {}) {
  const rawSearch = searchParams ? await searchParams : {}
  const { query, values } = parseProductFilterParams(rawSearch)

  const [brands, allCategories, products, settings] = await Promise.all([
    listBrands(),
    listCategories(),
    queryProducts(query),
    getPublicSiteSettings(),
  ])

  const primaryYard = settings.yards[0]

  return (
    <>
      <section className="inner-hero">
        <div className="container">
          <nav className="breadcrumbs" aria-label="Breadcrumb">
            <Link href="/">Home</Link>
            <span aria-hidden="true">/</span>
            <span>Catalog</span>
          </nav>
          <h1>Product Catalog</h1>
        </div>
      </section>

      <section className="section section--cream">
        <div className="container cat-layout">
          <CategorySidebar
            action="/categories"
            activeCategoryId={0}
            activeParentId={null}
            activeSlug=""
            brands={brands}
            categories={allCategories}
            values={values}
          />

          <div className="cat-main">
            <div className="cat-main-head">
              <div className="cat-main-title-wrap">
                <h2 className="cat-main-title">All Products</h2>
                <span className="cat-main-count">
                  {products.totalDocs} {products.totalDocs === 1 ? 'product' : 'products'}
                </span>
              </div>
            </div>

            <ProductList
              basePath="/categories"
              queryParams={values}
              result={products}
              whatsappPhone={primaryYard?.whatsapp || primaryYard?.phone}
            />
          </div>
        </div>
      </section>
    </>
  )
}
