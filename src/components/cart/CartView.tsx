'use client'

import Link from 'next/link'
import { useRouter } from 'next/navigation'
import React, { useEffect, useRef, useState } from 'react'

import { validateCartAction } from '@/app/(frontend)/cart/actions'
import { useShowPriceTag } from '@/components/ui/PriceVisibilityContext'
import { MAX_CART_QTY } from '@/lib/cart'
import { useCart } from './CartProvider'
import { EnquiryForm } from './EnquiryForm'

export function CartView() {
  const router = useRouter()
  const showPriceTag = useShowPriceTag()
  const { items, hydrated, updateQty, removeItem, replaceItems, clearCart } = useCart()
  const [notices, setNotices] = useState<string[]>([])
  const [qtyError, setQtyError] = useState<string | null>(null)
  const [enquiryOpen, setEnquiryOpen] = useState(false)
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

  useEffect(() => {
    if (!enquiryOpen) return
    const prevOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setEnquiryOpen(false)
    }
    document.addEventListener('keydown', onKeyDown)
    return () => {
      document.body.style.overflow = prevOverflow
      document.removeEventListener('keydown', onKeyDown)
    }
  }, [enquiryOpen])

  if (!hydrated) {
    return (
      <div className="empty-state">
        <p>Loading cart...</p>
      </div>
    )
  }

  return (
    <div className="jp-cart-wrap">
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
          <Link className="btn btn-teal btn-sm" href="/categories">
            Continue Shopping
          </Link>
        </div>
      ) : (
        <>
          <div className="jp-cart-topbar">
            <Link href="/categories" className="jp-back-link">
              <span className="ms" aria-hidden="true">
                arrow_back
              </span>
              Shopping Cart
            </Link>

            <button
              className="btn-link-danger"
              onClick={() => {
                setQtyError(null)
                clearCart()
              }}
              type="button"
            >
              Clear cart
            </button>
          </div>

          <div className="jp-cart-card">
            <ul className="jp-cart-items">
              {items.map((item) => (
                <li key={`${item.productId}-${item.size}`} className="jp-cart-row">
                  <div className="jp-cart-left">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={item.imageUrl || '/images/cat-essentials.jpg'}
                      alt={item.name}
                      width={58}
                      height={58}
                      className="jp-cart-thumb"
                    />
                    <div className="jp-cart-info">
                    {item.slug ? (
                      <Link className="jp-cart-title" href={`/product/${item.slug}`}>
                        {item.name}
                      </Link>
                    ) : (
                      <span className="jp-cart-title">{item.name}</span>
                    )}
                    <div className="jp-cart-meta">
                      <span>{item.size}</span>
                      {showPriceTag ? (
                        <span>
                          ·{' '}
                          {item.callForRate || item.rate == null
                            ? 'Call for rate'
                            : `₹${item.rate} ${item.unit}`}
                        </span>
                      ) : null}
                    </div>
                    <button
                      className="btn-link-danger jp-cart-remove"
                      onClick={() => {
                        setQtyError(null)
                        removeItem(item.productId, item.size)
                      }}
                      type="button"
                    >
                      Remove
                    </button>
                    </div>
                  </div>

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
                </li>
              ))}
            </ul>
          </div>

          <div className="jp-cart-footer">
            <div className="jp-cart-count">{items.length} Item(s)</div>
            <div className="jp-cart-footer-actions">
              <Link className="btn btn-white" href="/categories">
                <span className="ms" aria-hidden="true">
                  shopping_bag
                </span>
                Continue Shopping
              </Link>
              <button
                className="btn btn-teal jp-send-inquiry-btn"
                onClick={() => setEnquiryOpen(true)}
                type="button"
              >
                Send Inquiry
              </button>
            </div>
          </div>

          {enquiryOpen ? (
            <div
              className="enq-modal-backdrop"
              role="dialog"
              aria-modal="true"
              aria-label="Send Enquiry"
              onClick={(e) => {
                if (e.target === e.currentTarget) setEnquiryOpen(false)
              }}
            >
              <div className="enq-modal">
                <div className="enq-modal-head">
                  <h2 style={{ margin: 0, fontSize: 18 }}>Send Inquiry ({items.length} Item(s))</h2>
                  <button
                    type="button"
                    className="icon-btn icon-btn--plain"
                    aria-label="Close enquiry form"
                    onClick={() => setEnquiryOpen(false)}
                  >
                    <span className="ms" aria-hidden="true">
                      close
                    </span>
                  </button>
                </div>
                <div className="enq-modal-body">
                  <EnquiryForm
                    items={items}
                    onSuccess={(refCode) => {
                      setEnquiryOpen(false)
                      clearCart()
                      router.push(`/thank-you?ref=${encodeURIComponent(refCode)}`)
                    }}
                  />
                </div>
              </div>
            </div>
          ) : null}
        </>
      )}
    </div>
  )
}
