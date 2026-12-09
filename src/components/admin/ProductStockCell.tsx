import React from 'react'

export function ProductStockCell({ cellData }: { cellData?: boolean | null }) {
  const inStock = cellData !== false
  return (
    <span className={`sse-status-pill ${inStock ? 'sse-status-pill--won' : 'sse-status-pill--new'}`}>
      {inStock ? 'In Stock' : 'Out of Stock'}
    </span>
  )
}
