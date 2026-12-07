'use client'

import Link from 'next/link'
import React from 'react'

import { useCart } from './CartProvider'

export function CartLink() {
  const { items, hydrated } = useCart()
  return <Link href="/cart">Cart{hydrated ? ` (${items.length})` : ''}</Link>
}
