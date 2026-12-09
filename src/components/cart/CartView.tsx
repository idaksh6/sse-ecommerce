'use client'

import Link from 'next/link'
import { useRouter } from 'next/navigation'
import React, { useEffect, useRef, useState } from 'react'

import { validateCartAction } from '@/app/(frontend)/cart/actions'
import { MAX_CART_QTY } from '@/lib/cart'
import { useCart } from './CartProvider'
import { EnquiryForm } from './EnquiryForm'

export function CartView() {
  const router = useRouter()
  const { items, hydrated, updateQty, removeItem, replaceItems, clearCart } = useCart()
  const [notices, setNotices] = useState<string[]>([])
  const [qtyError, setQtyError] = useState<string | null>(null)
  const validatedOnceRef = useRef(false)

  useEffect(() => {
    if (!hydrated || validatedOnceRef.current) return
    validatedOnceRef.current = true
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
  }, [hydrated, items, replaceItems])

  if (!hydrated) {
    return (
      <div className="empty-state">
        <p>Loading cart...</p>
      </div>
    )
  }

  return (
    <div className="form-stack">
      {notices.length > 0 ? (
        <div className="form-alert" role="status">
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

      {qtyError ? (
        <p className="form-alert" role="alert">
          {qtyError}
        </p>
      ) : null}

      {items.length === 0 ? (
        <div className="empty-state">
          <p>Your enquiry cart is empty.</p>
          <Link className="btn btn-orange btn-sm" href="/categories">
            Browse categories
          </Link>
        </div>
      ) : (
        <div className="cart-layout">
          <div className="panel-card">
            <h2>Selected Items ({items.length})</h2>
            <div className="table-scroll">
              <table className="data-table">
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
                          <Link className="footer-map-link" href={`/product/${item.slug}`}>
                            {item.name}
                          </Link>
                        ) : (
                          item.name
                        )}
                      </td>
                      <td>{item.size}</td>
                      <td className="rate-cell">
                        {item.callForRate || item.rate == null
                          ? 'Call for rate'
                          : `₹${item.rate} ${item.unit}`}
                      </td>
                      <td>
                        <div className="qty-stepper">
                          <button
                            className="qty-btn"
                            disabled={item.qty <= 1}
                            onClick={() => {
                              setQtyError(updateQty(item.productId, item.size, item.qty - 1))
                            }}
                            type="button"
                            aria-label={`Decrease quantity for ${item.name}`}
                          >
                            -
                          </button>
                          <input
                            aria-label={`Quantity for ${item.name} (${item.size})`}
                            className="qty-input"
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
                            type="number"
                            value={item.qty}
                          />
                          <button
                            className="qty-btn"
                            disabled={item.qty >= MAX_CART_QTY}
                            onClick={() => {
                              setQtyError(updateQty(item.productId, item.size, item.qty + 1))
                            }}
                            type="button"
                            aria-label={`Increase quantity for ${item.name}`}
                          >
                            +
                          </button>
                        </div>
                      </td>
                      <td>
                        <button
                          className="btn-link-danger"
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
            </div>

            <div className="btn-row">
              <button
                className="btn btn-white btn-sm"
                onClick={() => {
                  setQtyError(null)
                  clearCart()
                }}
                type="button"
              >
                Clear cart
              </button>
              <Link className="btn btn-white btn-sm" href="/categories">
                Add more items
              </Link>
            </div>
          </div>

          <EnquiryForm
            items={items}
            onSuccess={(refCode) => {
              clearCart()
              router.push(`/thank-you?ref=${encodeURIComponent(refCode)}`)
            }}
          />
        </div>
      )}
    </div>
  )
}
