'use client'

import { useDocumentInfo } from '@payloadcms/ui'
import Link from 'next/link'
import React from 'react'

type EnquiryItem = {
  id?: string | null
  product?: number | { id?: number } | null
  productName?: string | null
  size?: string | null
  qty?: number | null
  unit?: string | null
  rate?: number | null
}

export function EnquiryItemsSummaryField() {
  const { initialData } = useDocumentInfo()
  const items = Array.isArray(initialData?.items) ? (initialData.items as EnquiryItem[]) : []

  if (items.length === 0) {
    return null
  }

  return (
    <div className="sse-enquiry-summary">
      <div className="sse-enquiry-summary__title">Enquired Items ({items.length})</div>
      <div className="sse-enquiry-summary__table-wrap">
        <table className="sse-enquiry-summary__table">
          <thead>
            <tr>
              <th>Product</th>
              <th>Size</th>
              <th>Qty</th>
              <th>Rate</th>
            </tr>
          </thead>
          <tbody>
            {items.map((item, idx) => {
              const productId =
                typeof item.product === 'object' && item.product !== null
                  ? item.product.id
                  : typeof item.product === 'number'
                    ? item.product
                    : null
              const rateText =
                typeof item.rate === 'number'
                  ? `₹${item.rate}${item.unit ? ` ${item.unit}` : ''}`
                  : 'Call for rate'

              return (
                <tr key={item.id ?? idx}>
                  <td>
                    {productId ? (
                      <Link href={`/admin/collections/products/${productId}`}>
                        {item.productName || `Product #${productId}`}
                      </Link>
                    ) : (
                      item.productName || '—'
                    )}
                  </td>
                  <td>{item.size || '—'}</td>
                  <td>{item.qty ?? '—'}</td>
                  <td>{rateText}</td>
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>
    </div>
  )
}
