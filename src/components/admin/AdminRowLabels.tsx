'use client'

import { useRowLabel } from '@payloadcms/ui'
import React from 'react'

export function HeroSlideRowLabel() {
  const { data, rowNumber } = useRowLabel<{
    heading?: string
    isActive?: boolean
  }>()

  const num = (rowNumber ?? 0) + 1
  const title = data?.heading?.trim() || 'Untitled slide'
  const status = data?.isActive === false ? 'Hidden' : 'Active'

  return (
    <span className="sse-row-label">
      <strong>Slide {num}:</strong> {title}{' '}
      <span className={`sse-row-badge ${data?.isActive === false ? 'is-muted' : 'is-active'}`}>
        {status}
      </span>
    </span>
  )
}

export function YardRowLabel() {
  const { data, rowNumber } = useRowLabel<{
    name?: string
    phone?: string
  }>()

  const num = (rowNumber ?? 0) + 1
  const name = data?.name?.trim() || `Yard ${num}`
  const phone = data?.phone?.trim()

  return (
    <span className="sse-row-label">
      <strong>{name}</strong>
      {phone ? <span className="sse-row-label__sub"> — {phone}</span> : null}
    </span>
  )
}

export function ProductSizeRowLabel() {
  const { data, rowNumber } = useRowLabel<{
    size?: string
    classOrThickness?: string
    rate?: number | null
    unit?: string
  }>()

  const num = (rowNumber ?? 0) + 1
  const size = data?.size?.trim() || `Size ${num}`
  const cls = data?.classOrThickness?.trim()
  const rateText =
    typeof data?.rate === 'number'
      ? `₹${data.rate.toLocaleString('en-IN')}`
      : 'Call for rate'
  const unit = data?.unit?.trim()

  return (
    <span className="sse-row-label">
      <strong>{size}</strong>
      {cls ? <span> ({cls})</span> : null}
      <span className="sse-row-label__sub">
        {' '}
        — {rateText}
        {typeof data?.rate === 'number' && unit ? ` / ${unit.replace(/^per\s+/i, '')}` : ''}
      </span>
    </span>
  )
}

export function TrustBulletRowLabel() {
  const { data, rowNumber } = useRowLabel<{ label?: string }>()
  const num = (rowNumber ?? 0) + 1
  return <span>{data?.label?.trim() || `Highlight ${num}`}</span>
}

export function WhyItemRowLabel() {
  const { data, rowNumber } = useRowLabel<{ title?: string }>()
  const num = (rowNumber ?? 0) + 1
  return (
    <span className="sse-row-label">
      <strong>Card {num}:</strong> {data?.title?.trim() || 'Untitled'}
    </span>
  )
}
