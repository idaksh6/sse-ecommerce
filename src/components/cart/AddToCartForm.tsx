'use client'

import Link from 'next/link'
import React, { useState } from 'react'

import { MAX_CART_QTY } from '@/lib/cart'
import { useCart } from './CartProvider'

type SizeOption = {
  size: string
  classOrThickness?: string | null
  rate?: number | null
  unit: string
}

type AddToCartFormProps = {
  productId: number
  slug: string
  name: string
  callForRate: boolean
  sizes: SizeOption[]
}

export function AddToCartForm({
  productId,
  slug,
  name,
  callForRate,
  sizes,
}: AddToCartFormProps) {
  const { addItem } = useCart()
  const [selectedSize, setSelectedSize] = useState(sizes[0]?.size ?? '')
  const [qtyInput, setQtyInput] = useState('1')
  const [error, setError] = useState<string | null>(null)
  const [added, setAdded] = useState(false)

  if (sizes.length === 0) return null

  const activeSize = sizes.find((s) => s.size === selectedSize) ?? sizes[0]

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    const parsedQty = Number(qtyInput)
    if (!Number.isInteger(parsedQty) || parsedQty < 1 || parsedQty > MAX_CART_QTY) {
      setError(`Quantity must be a whole number between 1 and ${MAX_CART_QTY}.`)
      setAdded(false)
      return
    }

    setError(null)
    addItem({
      productId,
      slug,
      name,
      size: activeSize.size,
      unit: activeSize.unit,
      rate: callForRate ? null : (activeSize.rate ?? null),
      callForRate,
      qty: parsedQty,
    })
    setAdded(true)
  }

  return (
    <form className="filters" onSubmit={handleSubmit}>
      <label>
        Size
        <select
          onChange={(e) => {
            setSelectedSize(e.target.value)
            setAdded(false)
          }}
          value={activeSize.size}
        >
          {sizes.map((s) => (
            <option key={s.size} value={s.size}>
              {s.size}
              {s.classOrThickness ? ` (${s.classOrThickness})` : ''}
              {callForRate || s.rate == null ? ' — Call for rate' : ` — ₹${s.rate} ${s.unit}`}
            </option>
          ))}
        </select>
      </label>

      <label>
        Quantity
        <input
          max={MAX_CART_QTY}
          min={1}
          onChange={(e) => {
            setQtyInput(e.target.value)
            setError(null)
            setAdded(false)
          }}
          step={1}
          type="number"
          value={qtyInput}
        />
      </label>

      <button type="submit">Add to Enquiry Cart</button>

      {error ? <p role="alert">{error}</p> : null}
      {added ? (
        <span>
          Added to cart. <Link href="/cart">View cart</Link>
        </span>
      ) : null}
    </form>
  )
}
