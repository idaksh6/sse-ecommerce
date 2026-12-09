import type { Metadata } from 'next'
import Link from 'next/link'
import React from 'react'

import { ProductFilters } from '@/components/catalogue/ProductFilters'
import { ProductList } from '@/components/catalogue/ProductList'
import { getPublicSiteSettings, listBrands, queryProducts } from '@/lib/catalogue'
import { parseProductFilterParams, type RawSearchParams } from '@/lib/search-params'
import { buildSearchMetadata } from '@/lib/seo'

export const dynamic = 'force-dynamic'

type PageProps = {
  searchParams: Promise<RawSearchParams>
}

export async function generateMetadata({ searchParams }: PageProps): Promise<Metadata> {
  const raw = await searchParams
  const q = Array.isArray(raw.q) ? raw.q[0] : raw.q
  return buildSearchMetadata(q)
}

export default async function SearchPage({ searchParams }: PageProps) {
  const rawSearch = await searchParams
  const { query, values } = parseProductFilterParams(rawSearch)

  const [brands, products, settings] = await Promise.all([
    listBrands(),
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
            <span>Search</span>
          </nav>
          <h1>Search Products</h1>
          <p className="inner-hero-sub">
            {values.q
              ? `Showing results for "${values.q}"`
              : 'Filter by brand, size, stock availability, or specification.'}
          </p>
        </div>
      </section>

      <section className="section section--cream">
        <div className="container">
          <ProductFilters action="/search" brands={brands} showSearch values={values} />
          <ProductList
            basePath="/search"
            queryParams={values}
            result={products}
            whatsappPhone={primaryYard?.whatsapp || primaryYard?.phone}
          />
        </div>
      </section>
    </>
  )
}
