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
  const canonical = buildAbsoluteUrl('/category')
  return {
    title: 'All Products | SSE Hardware',
    description:
      'Browse all borewell casing pipes, MS & GI collars, PVC pipes, and hardware essentials at SSE Hardware.',
    alternates: { canonical },
  }
}

type PageProps = {
  searchParams: Promise<RawSearchParams>
}

export default async function AllCategoryProductsPage({ searchParams }: PageProps) {
  const rawSearch = await searchParams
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
            <Link href="/categories">Categories</Link>
            <span aria-hidden="true">/</span>
            <span>All Products</span>
          </nav>

          <h1>All Products</h1>
        </div>
      </section>

      <section className="section section--cream">
        <div className="container cat-layout">
          <CategorySidebar
            action="/category"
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
              basePath="/category"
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
