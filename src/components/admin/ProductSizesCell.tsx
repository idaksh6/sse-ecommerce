import React from 'react'

type SizeRow = {
  size?: string
  rate?: number | null
}

type Props = {
  cellData?: SizeRow[] | null
  rowData?: {
    callForRate?: boolean | null
  }
}

export function ProductSizesCell({ cellData, rowData }: Props) {
  const sizes = Array.isArray(cellData) ? cellData : []
  if (sizes.length === 0) return <span>0 sizes</span>

  const rates = sizes
    .map((s) => s.rate)
    .filter((r): r is number => typeof r === 'number' && Number.isFinite(r))

  const countLabel = `${sizes.length} ${sizes.length === 1 ? 'size' : 'sizes'}`

  if (rowData?.callForRate || rates.length === 0) {
    return <span>{countLabel} · Call for rate</span>
  }

  const min = Math.min(...rates)
  const max = Math.max(...rates)
  const priceLabel =
    min === max
      ? `₹${min.toLocaleString('en-IN')}`
      : `₹${min.toLocaleString('en-IN')}–₹${max.toLocaleString('en-IN')}`

  return (
    <span>
      {countLabel} · <strong>{priceLabel}</strong>
    </span>
  )
}
