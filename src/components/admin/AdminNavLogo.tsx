'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import React from 'react'

export function AdminNavLogo() {
  const isDashboard = usePathname() === '/admin'

  return (
    <>
      <Link className="sse-nav-brand" href="/admin">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img alt="SSE — Sri Siddalingeshwara Enterprises" src="/sse-logo.png" />
      </Link>
      <Link
        aria-current={isDashboard ? 'page' : undefined}
        className="nav__link sse-nav-dashboard"
        href="/admin"
        id="nav-dashboard"
      >
        {isDashboard ? <div className="nav__link-indicator" /> : null}
        <span className="nav__link-label">Dashboard</span>
      </Link>
      <Link className="nav__link" href="/" id="nav-storefront">
        <span className="nav__link-label">← Back to Storefront</span>
      </Link>
    </>
  )
}
