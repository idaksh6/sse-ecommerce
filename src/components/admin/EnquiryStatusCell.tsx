import type { DefaultServerCellComponentProps } from 'payload'
import React from 'react'

const LABELS: Record<string, string> = {
  new: 'New',
  called: 'Called',
  quoted: 'Quoted',
  won: 'Won',
  lost: 'Lost',
}

export function EnquiryStatusCell({ cellData }: DefaultServerCellComponentProps) {
  const value = typeof cellData === 'string' ? cellData : 'new'
  const label = LABELS[value] ?? value
  return <span className={`sse-status-pill sse-status-pill--${value}`}>{label}</span>
}
