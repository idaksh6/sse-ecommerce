import Link from 'next/link'
import React from 'react'

export function AdminNavLogo() {
  return (
    <Link className="sse-nav-brand" href="/admin">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img alt="SSE — Sri Siddalingeshwara Enterprises" src="/sse-logo.png" />
    </Link>
  )
}
