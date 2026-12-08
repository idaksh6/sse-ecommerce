import type { DefaultServerCellComponentProps } from 'payload'
import React from 'react'

type ItemRow = { qty?: number | null }

export function EnquiryItemsCell({ cellData }: DefaultServerCellComponentProps) {
  const rows = Array.isArray(cellData) ? (cellData as ItemRow[]) : []
  const count = rows.length
  const totalQty = rows.reduce((sum, r) => sum + (typeof r?.qty === 'number' ? r.qty : 0), 0)

  if (count === 0) return <span>0 items</span>

  const label = `${count} ${count === 1 ? 'item' : 'items'}`
  return (
    <span>
      {label}
      {totalQty > 0 ? ` (${totalQty} qty)` : ''}
    </span>
  )
}
