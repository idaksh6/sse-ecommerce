'use client'

import Link from 'next/link'
import React, { useEffect, useState } from 'react'

import { validateCartAction } from '@/app/(frontend)/cart/actions'
import { MAX_CART_QTY } from '@/lib/cart'
import { useCart } from './CartProvider'
import { EnquiryForm } from './EnquiryForm'

export function CartView() {
  const { items, hydrated, updateQty, removeItem, replaceItems, clearCart } = useCart()
  const [notices, setNotices] = useState<string[]>([])
  const [qtyError, setQtyError] = useState<string | null>(null)
  const [submittedRef, setSubmittedRef] = useState<string | null>(null)
  const [validatedOnce, setValidatedOnce] = useState(false)

  useEffect(() => {
    if (!hydrated || validatedOnce) return
    setValidatedOnce(true)
    if (items.length === 0) return

    let active = true
    validateCartAction(items)
      .then((res) => {
        if (!active) return
        if (res.removedNotices.length > 0) {
          setNotices(res.removedNotices)
        }
        replaceItems(res.items)
      })
      .catch(() => {})

    return () => {
      active = false
    }
  }, [hydrated, validatedOnce, items, replaceItems])

  if (!hydrated) {
    return <p>Loading cart...</p>
  }

  return (
    <div>
      {notices.length > 0 ? (
        <div role="status">
          <p>
            <strong>Notice:</strong>
          </p>
          <ul>
            {notices.map((msg, idx) => (
              <li key={idx}>{msg}</li>
            ))}
          </ul>
        </div>
      ) : null}

      {qtyError ? <p role="alert">{qtyError}</p> : null}

      {submittedRef ? (
        <div role="status">
          <p>
            <strong>Enquiry submitted!</strong> Reference: <code>{submittedRef}</code>
          </p>
          <p>
            <Link href="/categories">Continue browsing</Link>
          </p>
        </div>
      ) : items.length === 0 ? (
        <div>
          <p>Your enquiry cart is empty.</p>
          <p>
            <Link href="/categories">Browse categories</Link>
          </p>
        </div>
      ) : (
        <div>
          <table>
            <thead>
              <tr>
                <th>Product</th>
                <th>Size</th>
                <th>Rate</th>
                <th>Qty</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              {items.map((item) => (
                <tr key={`${item.productId}-${item.size}`}>
                  <td>
                    {item.slug ? (
                      <Link href={`/product/${item.slug}`}>{item.name}</Link>
                    ) : (
                      item.name
                    )}
                  </td>
                  <td>{item.size}</td>
                  <td>
                    {item.callForRate || item.rate == null
                      ? 'Call for rate'
                      : `₹${item.rate} ${item.unit}`}
                  </td>
                  <td>
                    <button
                      disabled={item.qty <= 1}
                      onClick={() => {
                        setQtyError(updateQty(item.productId, item.size, item.qty - 1))
                      }}
                      type="button"
                    >
                      -
                    </button>{' '}
                    <input
                      aria-label={`Quantity for ${item.name} (${item.size})`}
                      max={MAX_CART_QTY}
                      min={1}
                      onChange={(e) => {
                        const val = Number(e.target.value)
                        if (!Number.isInteger(val) || val < 1) {
                          setQtyError('Quantity must be at least 1.')
                          return
                        }
                        setQtyError(updateQty(item.productId, item.size, val))
                      }}
                      style={{ width: '70px' }}
                      type="number"
                      value={item.qty}
                    />{' '}
                    <button
                      disabled={item.qty >= MAX_CART_QTY}
                      onClick={() => {
                        setQtyError(updateQty(item.productId, item.size, item.qty + 1))
                      }}
                      type="button"
                    >
                      +
                    </button>
                  </td>
                  <td>
                    <button
                      onClick={() => {
                        setQtyError(null)
                        removeItem(item.productId, item.size)
                      }}
                      type="button"
                    >
                      Remove
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>

          <p>
            <button
              onClick={() => {
                setQtyError(null)
                clearCart()
              }}
              type="button"
            >
              Clear cart
            </button>
          </p>

          <hr />

          <EnquiryForm
            items={items}
            onSuccess={(refCode) => {
              setSubmittedRef(refCode)
              clearCart()
            }}
          />
        </div>
      )}
    </div>
  )
}
