import type { Metadata } from 'next'
import Link from 'next/link'
import React from 'react'

import { CartView } from '@/components/cart/CartView'

export const dynamic = 'force-dynamic'

export const metadata: Metadata = {
  title: 'Enquiry Cart | SSE Hardware',
  robots: {
    index: false,
    follow: false,
  },
}

export default function CartPage() {
  return (
    <>
      <section className="inner-hero">
        <div className="container">
          <nav className="breadcrumbs" aria-label="Breadcrumb">
            <Link href="/">Home</Link>
            <span aria-hidden="true">/</span>
            <span>Enquiry Cart</span>
          </nav>
          <h1>Enquiry Cart</h1>
          <p className="inner-hero-sub">
            Review your selected pipes, collars, and fittings, then send your enquiry for yard
            rates and availability.
          </p>
        </div>
      </section>

      <section className="section section--cream">
        <div className="container">
          <CartView />
        </div>
      </section>
    </>
  )
}
