'use client'

import Link from 'next/link'
import React, { useState } from 'react'

import { useShowPriceTag } from '@/components/ui/PriceVisibilityContext'
import { useOptionalToast } from '@/components/ui/ToastProvider'
import { MAX_CART_QTY } from '@/lib/cart'
import { useCart } from './CartProvider'

type SizeOption = {
  size: string
  classOrThickness?: string | null
  rate?: number | null
  unit: string
  inStock?: boolean | null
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
  const toast = useOptionalToast()
  const showPriceTag = useShowPriceTag()
  const [selectedSize, setSelectedSize] = useState(
    (sizes.find((s) => s.inStock !== false) ?? sizes[0])?.size ?? '',
  )
  const [qtyInput, setQtyInput] = useState('1')
  const [error, setError] = useState<string | null>(null)
  const [added, setAdded] = useState(false)

  if (sizes.length === 0) return null

  const activeSize = sizes.find((s) => s.size === selectedSize) ?? sizes[0]
  const unavailable = activeSize.inStock === false

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (unavailable) return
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
    toast?.showToast(`${name} (${activeSize.size}) added to cart`)
  }

  return (
    <form className="form-stack" onSubmit={handleSubmit}>
      <div className="jp-add-cart-row">
        <div className="field-group">
          <label htmlFor="add-size">Size</label>
          <select
            className="field-select"
            id="add-size"
            onChange={(e) => {
              setSelectedSize(e.target.value)
              setAdded(false)
            }}
            value={activeSize.size}
          >
            {sizes.map((s) => (
              <option key={s.size} value={s.size} disabled={s.inStock === false}>
                {s.size}
                {s.classOrThickness ? ` (${s.classOrThickness})` : ''}
                {!showPriceTag
                  ? ' — Enquire for rate'
                  : callForRate || s.rate == null
                    ? ' — Call for rate'
                    : ` — ₹${s.rate} ${s.unit}`}
                {s.inStock === false ? ' (Out of stock)' : ''}
              </option>
            ))}
          </select>
        </div>

        <div className="field-group">
          <label htmlFor="add-qty">Quantity</label>
          <input
            className="field-input"
            id="add-qty"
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
        </div>

        <button
          className="btn btn-orange"
          disabled={unavailable}
          type="submit"
          style={{ minHeight: 42, whiteSpace: 'nowrap' }}
        >
          <span className="ms" aria-hidden="true">
            shopping_cart
          </span>
          {unavailable ? 'Out of stock' : 'Add to Cart'}
        </button>
      </div>

      {error ? (
        <p className="form-alert" role="alert">
          {error}
        </p>
      ) : null}
      {added ? (
        <span className="form-success">
          Added to cart. <Link href="/cart">View cart</Link>
        </span>
      ) : null}
    </form>
  )
}
