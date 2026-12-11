'use client'

import Link from 'next/link'
import React from 'react'

type CategoryNameCellProps = {
  cellData?: string
  rowData?: {
    id?: number | string
    parent?: unknown
  }
}

export function CategoryNameCell({ cellData, rowData }: CategoryNameCellProps) {
  const hasParent = Boolean(rowData?.parent)
  const label = cellData || 'Untitled'
  const href = rowData?.id ? `/admin/collections/categories/${rowData.id}` : '#'

  return (
    <Link
      href={href}
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        paddingLeft: hasParent ? 18 : 0,
        fontWeight: hasParent ? 500 : 700,
        color: 'inherit',
        textDecoration: 'none',
      }}
    >
      {hasParent ? (
        <span style={{ opacity: 0.55, marginRight: 6 }} aria-hidden="true">
          ↳
        </span>
      ) : null}
      <span>{label}</span>
    </Link>
  )
}
