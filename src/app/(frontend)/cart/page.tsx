import React from 'react'

import { CartView } from '@/components/cart/CartView'

export const dynamic = 'force-dynamic'

export default function CartPage() {
  return (
    <div>
      <h1>Enquiry Cart</h1>
      <CartView />
    </div>
  )
}
