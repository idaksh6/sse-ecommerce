'use client'

import Link from 'next/link'
import React from 'react'

import { useOptionalCart } from '@/components/cart/CartProvider'
import { useOptionalToast } from '@/components/ui/ToastProvider'
import { buildWhatsAppLink } from '@/lib/contact-links'
import type { Brand, Media, Product } from '@/payload-types'

export type ProductCardVariant = 'accent' | 'clay' | 'olive'
export type ProductAccentColor = 'teal' | 'pine' | 'terra' | 'olive'

type ProductCardProps = {
  product: Product
  variant?: ProductCardVariant
  accentColor?: ProductAccentColor
  whatsappPhone?: string | null
}

function formatUnitShort(unit: string | null | undefined): string {
  if (!unit) return ''
  return unit.replace(/^per\s+/i, '/ ')
}

function formatInr(rate: number): string {
  return `₹${rate.toLocaleString('en-IN')}`
}

export function ProductCard({
  product,
  variant = 'accent',
  accentColor = 'teal',
  whatsappPhone,
}: ProductCardProps) {
  const cart = useOptionalCart()
  const toast = useOptionalToast()

  const firstImage =
    Array.isArray(product.images) &&
    product.images[0] &&
    typeof product.images[0] === 'object'
      ? (product.images[0] as Media)
      : null

  const imgSrc = firstImage?.sizes?.card?.url || firstImage?.url || '/images/cat-essentials.jpg'
  const imgAlt = firstImage?.alt || product.name

  const firstSize = Array.isArray(product.sizes) ? product.sizes[0] : undefined
  const sizeCount = Array.isArray(product.sizes) ? product.sizes.length : 0

  const brandName =
    typeof product.brand === 'object' && product.brand !== null
      ? (product.brand as Brand).name
      : null

  const badgeText =
    firstSize?.classOrThickness ||
    (Array.isArray(product.tags) && product.tags[0] ? product.tags[0].toUpperCase() : null) ||
    (product.inStock === false ? 'Out of stock' : 'In stock')

  const isCallForRate = Boolean(product.callForRate) || firstSize?.rate == null
  const rateDisplay = isCallForRate ? 'Call for rate' : formatInr(Number(firstSize!.rate))
  const unitDisplay = isCallForRate ? '' : formatUnitShort(firstSize?.unit)

  const waHref =
    buildWhatsAppLink({
      phone: whatsappPhone || '9449775846',
      productName: product.name,
      size: firstSize?.size,
    }) ||
    `https://wa.me/919449775846?text=${encodeURIComponent(`Hello SSE Hardware, I would like to enquire about ${product.name}`)}`

  const cardClass =
    variant === 'clay'
      ? 'prod-card prod--clay'
      : variant === 'olive'
        ? 'prod-card prod--olive'
        : `prod-card prod--accent accent--${accentColor}`

  const tagClass =
    variant === 'olive'
      ? 'tag tag--olive'
      : variant === 'clay'
        ? `tag tag--${accentColor === 'olive' ? 'olive' : accentColor === 'pine' ? 'pine' : 'terra'}`
        : `tag tag--${accentColor}`

  const enqClass =
    variant === 'clay'
      ? 'btn-enq enq--blush'
      : variant === 'olive'
        ? 'btn-enq enq--lime'
        : 'btn-enq enq--mint'

  const handleAddToCart = () => {
    if (!firstSize || !cart) return
    cart.addItem({
      productId: product.id,
      slug: product.slug,
      name: product.name,
      size: firstSize.size,
      unit: firstSize.unit,
      rate: product.callForRate ? null : (firstSize.rate ?? null),
      callForRate: Boolean(product.callForRate),
      qty: 1,
    })
    toast?.showToast(`${product.name} (${firstSize.size}) added to cart`)
  }

  return (
    <article className={cardClass}>
      <div className="prod-media">
        <Link href={`/product/${product.slug}`} aria-label={product.name}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={imgSrc} width={800} height={600} alt={imgAlt} loading="lazy" />
        </Link>
        <span className={tagClass}>{badgeText}</span>
        {variant === 'clay' ? <span className="price-pill">{rateDisplay}</span> : null}
      </div>

      <div className="prod-body">
        {brandName || sizeCount > 0 ? (
          <p className="rating">
            {brandName ? brandName : 'SSE Stock'}
            {firstSize ? (
              <span>
                {' '}
                · {firstSize.size}
                {sizeCount > 1 ? ` (+${sizeCount - 1} more)` : ''}
              </span>
            ) : null}
          </p>
        ) : null}

        <h3>
          <Link href={`/product/${product.slug}`}>{product.name}</Link>
        </h3>

        <p className="spec">{product.shortSpec || 'ISI grade borewell & plumbing supply'}</p>

        {variant === 'clay' ? (
          <div className="prod-foot prod-actions">
            {firstSize ? (
              <button type="button" className="btn-add" onClick={handleAddToCart}>
                <span className="ms" aria-hidden="true">
                  shopping_cart
                </span>
                Add to Cart
              </button>
            ) : (
              <Link className="btn-add" href={`/product/${product.slug}`}>
                View Details
              </Link>
            )}
            <a className={enqClass} href={waHref} target="_blank" rel="noopener noreferrer">
              Enquiry
            </a>
          </div>
        ) : (
          <div className="prod-foot">
            <p className="rate">
              <span>Rate</span>
              <strong>{rateDisplay}</strong>
              {unitDisplay ? <small>{unitDisplay}</small> : null}
            </p>
            <div className="prod-actions">
              {firstSize ? (
                <button
                  type="button"
                  className="cart-round"
                  onClick={handleAddToCart}
                  aria-label={`Add ${product.name} to cart`}
                >
                  <span className="ms" aria-hidden="true">
                    shopping_cart
                  </span>
                </button>
              ) : null}
              <a className={enqClass} href={waHref} target="_blank" rel="noopener noreferrer">
                Enquiry
              </a>
            </div>
          </div>
        )}
      </div>
    </article>
  )
}
