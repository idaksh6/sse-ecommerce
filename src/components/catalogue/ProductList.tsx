import Link from 'next/link'
import React from 'react'

import type { PaginatedProducts } from '@/lib/catalogue'

type ProductListProps = {
  basePath: string
  queryParams: Record<string, string | undefined>
  result: PaginatedProducts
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

export function ProductList({ basePath, queryParams, result }: ProductListProps) {
  if (result.docs.length === 0) {
    return <p>No matching products found.</p>
  }

  return (
    <div>
      <p>
        Showing {result.docs.length} of {result.totalDocs} product(s)
      </p>
      <ul className="product-list">
        {result.docs.map((product) => {
          const brandName =
            product.brand && typeof product.brand === 'object' ? product.brand.name : null
          const catName =
            product.category && typeof product.category === 'object' ? product.category.name : null
          const firstSize = product.sizes?.[0]

          return (
            <li className="product-item" key={product.id}>
              <div>
                <strong>
                  <Link href={`/product/${product.slug}`}>{product.name}</Link>
                </strong>
                {brandName ? ` · ${brandName}` : ''}
                {catName ? ` · ${catName}` : ''}
                {!product.inStock ? ' · Out of stock' : ''}
              </div>
              {product.shortSpec ? <div>{product.shortSpec}</div> : null}
              {firstSize ? (
                <div>
                  {product.sizes.length} size(s) ·{' '}
                  {product.callForRate || firstSize.rate == null
                    ? 'Call for rate'
                    : `₹${firstSize.rate} ${firstSize.unit}`}
                </div>
              ) : null}
            </li>
          )
        })}
      </ul>

      {result.totalPages > 1 ? (
        <div className="pagination">
          {result.hasPrevPage ? (
            <Link href={buildPageHref(basePath, queryParams, result.page - 1)}>Previous</Link>
          ) : (
            <span>Previous</span>
          )}
          <span>
            Page {result.page} of {result.totalPages}
          </span>
          {result.hasNextPage ? (
            <Link href={buildPageHref(basePath, queryParams, result.page + 1)}>Next</Link>
          ) : (
            <span>Next</span>
          )}
        </div>
      ) : null}
    </div>
  )
}
