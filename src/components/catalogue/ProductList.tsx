import Link from 'next/link'
import React from 'react'

import { ProductCard } from '@/components/catalogue/ProductCard'
import type { PaginatedProducts } from '@/lib/catalogue'

type ProductListProps = {
  basePath: string
  queryParams: Record<string, string | undefined>
  result: PaginatedProducts
  whatsappPhone?: string | null
}

function buildPageHref(basePath: string, params: Record<string, string | undefined>, page: number) {
  const qs = new URLSearchParams()
  for (const [k, v] of Object.entries(params)) {
    if (v && k !== 'page') qs.set(k, v)
  }
  if (page > 1) qs.set('page', String(page))
  const str = qs.toString()
  return str ? `${basePath}?${str}` : basePath
}

const ACCENTS = ['teal', 'pine', 'terra', 'olive'] as const

export function ProductList({
  basePath,
  queryParams,
  result,
  whatsappPhone,
}: ProductListProps) {
  if (result.docs.length === 0) {
    return (
      <div className="empty-state">
        <p>No matching products found.</p>
        <Link className="btn btn-white btn-sm" href={basePath}>
          Clear filters
        </Link>
      </div>
    )
  }

  return (
    <div>
      <div className="results-meta">
        <span>
          Showing {result.docs.length} of {result.totalDocs} product(s)
        </span>
      </div>

      <div className="prod-grid prod-grid--listing">
        {result.docs.map((product, idx) => (
          <ProductCard
            key={product.id}
            product={product}
            variant="accent"
            accentColor={ACCENTS[idx % ACCENTS.length]}
            whatsappPhone={whatsappPhone}
          />
        ))}
      </div>

      {result.totalPages > 1 ? (
        <div className="pagination">
          {result.hasPrevPage ? (
            <Link href={buildPageHref(basePath, queryParams, result.page - 1)}>Previous</Link>
          ) : (
            <span className="page-pill page-disabled">Previous</span>
          )}
          <span className="page-pill">
            Page {result.page} of {result.totalPages}
          </span>
          {result.hasNextPage ? (
            <Link href={buildPageHref(basePath, queryParams, result.page + 1)}>Next</Link>
          ) : (
            <span className="page-pill page-disabled">Next</span>
          )}
        </div>
      ) : null}
    </div>
  )
}
