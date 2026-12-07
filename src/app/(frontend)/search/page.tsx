import React from 'react'

import { ProductFilters } from '@/components/catalogue/ProductFilters'
import { ProductList } from '@/components/catalogue/ProductList'
import { listBrands, queryProducts } from '@/lib/catalogue'
import { parseProductFilterParams, type RawSearchParams } from '@/lib/search-params'

export const dynamic = 'force-dynamic'

type PageProps = {
  searchParams: Promise<RawSearchParams>
}

export default async function SearchPage({ searchParams }: PageProps) {
  const rawSearch = await searchParams
  const { query, values } = parseProductFilterParams(rawSearch)

  const [brands, products] = await Promise.all([listBrands(), queryProducts(query)])

  return (
    <div>
      <h1>Search Products</h1>
      <ProductFilters action="/search" brands={brands} showSearch values={values} />
      <ProductList basePath="/search" queryParams={values} result={products} />
    </div>
  )
}
