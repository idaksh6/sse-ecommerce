import React from 'react'

export function AdminIcon() {
  return (
    <span aria-label="SSE Dashboard" className="sse-admin-icon">
      <svg height="20" viewBox="0 0 28 20" width="28" xmlns="http://www.w3.org/2000/svg">
        <rect fill="#0d6e64" height="20" rx="4" width="28" />
        <text
          fill="#ffffff"
          fontFamily="system-ui, sans-serif"
          fontSize="10"
          fontWeight="800"
          textAnchor="middle"
          x="14"
          y="13.5"
        >
          SSE
        </text>
      </svg>
    </span>
  )
}
