import type { Metadata } from 'next'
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
    <div>
      <h1>Enquiry Cart</h1>
      <CartView />
    </div>
  )
}
