'use client'

import Link from 'next/link'
import React from 'react'

import { useOptionalCart } from '@/components/cart/CartProvider'
import { useShowPriceTag } from '@/components/ui/PriceVisibilityContext'
import { useOptionalToast } from '@/components/ui/ToastProvider'
import { isSizeAvailable } from '@/lib/cart'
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
}: ProductCardProps) {
  const cart = useOptionalCart()
  const toast = useOptionalToast()
  const showPriceTag = useShowPriceTag()

  const firstImage =
    Array.isArray(product.images) &&
    product.images[0] &&
    typeof product.images[0] === 'object'
      ? (product.images[0] as Media)
      : null

  const imgSrc = firstImage?.sizes?.card?.url || firstImage?.url || '/images/cat-essentials.jpg'
  const imgAlt = firstImage?.alt || product.name

  const sizes = Array.isArray(product.sizes) ? product.sizes : []
  const firstSize = sizes[0]
  const sizeCount = sizes.length
  // Cart button adds the first size that can actually be supplied
  const cartSize = sizes.find((s) => isSizeAvailable(product.inStock, s.inStock))

  const brandName =
    typeof product.brand === 'object' && product.brand !== null
      ? (product.brand as Brand).name
      : null

  const badgeText =
    firstSize?.classOrThickness ||
    (Array.isArray(product.tags) && product.tags[0] ? product.tags[0].toUpperCase() : null) ||
    (product.inStock === false ? 'Out of stock' : 'In stock')

  const isCallForRate = !showPriceTag || Boolean(product.callForRate) || firstSize?.rate == null
  const rateDisplay = !showPriceTag
    ? 'Enquire for rate'
    : isCallForRate
      ? 'Call for rate'
      : formatInr(Number(firstSize!.rate))
  const unitDisplay = isCallForRate ? '' : formatUnitShort(firstSize?.unit)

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
    if (!cartSize || !cart) return
    cart.addItem({
      productId: product.id,
      slug: product.slug,
      name: product.name,
      size: cartSize.size,
      unit: cartSize.unit,
      rate: product.callForRate ? null : (cartSize.rate ?? null),
      callForRate: Boolean(product.callForRate),
      qty: 1,
    })
    toast?.showToast(`${product.name} (${cartSize.size}) added to cart`)
  }

  return (
    <article className={cardClass}>
      <div className="prod-media">
        <Link href={`/product/${product.slug}`} aria-label={product.name}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={imgSrc} width={800} height={600} alt={imgAlt} loading="lazy" />
        </Link>
        <span className={tagClass}>{badgeText}</span>
        {variant === 'clay' && showPriceTag ? <span className="price-pill">{rateDisplay}</span> : null}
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
            {cartSize ? (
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
            <Link href={`/inquiry?product=${product.slug}`} className={enqClass}>
              Enquire Now
            </Link>
          </div>
        ) : (
          <div className="prod-foot">
            <p className="rate">
              <span>Rate</span>
              <strong>{rateDisplay}</strong>
              {unitDisplay ? <small>{unitDisplay}</small> : null}
            </p>
            <div className="prod-actions">
              {cartSize ? (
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
              <Link href={`/inquiry?product=${product.slug}`} className={enqClass}>
                Enquire Now
              </Link>
            </div>
          </div>
        )}
      </div>
    </article>
  )
}
