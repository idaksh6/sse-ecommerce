import React from 'react'

export function ProductFeaturedCell({ cellData }: { cellData?: boolean | null }) {
  if (!cellData) {
    return <span style={{ color: 'var(--theme-elevation-500)' }}>—</span>
  }
  return <span className="sse-status-pill sse-status-pill--called">Featured</span>
}
