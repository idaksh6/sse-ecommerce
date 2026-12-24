import Link from 'next/link'
import React from 'react'

type EditActionCellProps = {
  collectionSlug?: string
  rowData?: {
    id?: string | number
  }
}

export function EditActionCell({ collectionSlug, rowData }: EditActionCellProps) {
  if (!collectionSlug || !rowData?.id) return null

  return (
    <Link
      href={`/admin/collections/${collectionSlug}/${rowData.id}`}
      title="Edit"
      aria-label="Edit"
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        justifyContent: 'center',
        width: '30px',
        height: '30px',
        borderRadius: '6px',
        border: '1px solid #cbd5e1',
        background: '#f8fafc',
        color: '#0c5d53',
      }}
    >
      <svg
        width="14"
        height="14"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
      >
        <path d="M12 20h9" />
        <path d="M16.5 3.5a2.121 2.121 0 0 1 3 3L7 19l-4 1 1-4L16.5 3.5z" />
      </svg>
    </Link>
  )
}
