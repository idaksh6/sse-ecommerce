import type { Metadata } from 'next'
import Link from 'next/link'
import React from 'react'

import { QuickEnquiryForm } from '@/components/catalogue/QuickEnquiryForm'
import { isSizeAvailable } from '@/lib/cart'
import { getProductBySlug, getPublicSiteSettings } from '@/lib/catalogue'
import { DEFAULT_YARD } from '@/lib/contact-links'
import type { Brand, Media } from '@/payload-types'

export const dynamic = 'force-dynamic'

export const metadata: Metadata = {
  title: 'Product Inquiry | SSE Hardware',
  description: 'Send a product inquiry or request bulk rates from SSE Hardware.',
}

type PageProps = {
  searchParams: Promise<{ product?: string; size?: string; qty?: string }>
}

export default async function InquiryPage({ searchParams }: PageProps) {
  const { product: productSlug } = await searchParams
  const [settings, product] = await Promise.all([
    getPublicSiteSettings(),
    productSlug?.trim() ? getProductBySlug(productSlug.trim()) : Promise.resolve(null),
  ])

  const primaryYard = settings.yards[0] ?? DEFAULT_YARD

  if (!product) {
    return (
      <section className="section section--cream">
        <div className="container">
          <div className="jp-product-topbar">
            <Link href="/categories" className="jp-back-link">
              <span className="ms" aria-hidden="true">
                arrow_back
              </span>
              Continue Shopping
            </Link>
          </div>

          <div className="empty-state">
            <h1>Your Inquiry List is Empty</h1>
            <p>Select any product and click Enquire Now to attach it to an inquiry form.</p>
            <div style={{ display: 'flex', gap: 12, justifyContent: 'center', flexWrap: 'wrap' }}>
              <Link className="btn btn-teal" href="/categories">
                Browse Catalog
              </Link>
              <Link className="btn btn-white" href="/cart">
                View Enquiry Cart
              </Link>
            </div>
          </div>
        </div>
      </section>
    )
  }

  const brand = product.brand && typeof product.brand === 'object' ? (product.brand as Brand) : null
  const category = product.category && typeof product.category === 'object' ? product.category : null
  const firstImage =
    Array.isArray(product.images) &&
    product.images[0] &&
    typeof product.images[0] === 'object'
      ? (product.images[0] as Media)
      : null
  const imgSrc =
    firstImage?.sizes?.large?.url ||
    firstImage?.sizes?.card?.url ||
    firstImage?.url ||
    '/images/cat-essentials.jpg'

  const sizeOptions = product.sizes.map((row) => ({
    size: row.size,
    classOrThickness: row.classOrThickness,
    rate: row.rate,
    unit: row.unit,
    inStock: isSizeAvailable(product.inStock, row.inStock),
  }))

  return (
    <section className="section section--cream jp-product-section">
      <div className="container">
        <div className="jp-product-topbar">
          <Link href={`/product/${product.slug}`} className="jp-back-link">
            <span className="ms" aria-hidden="true">
              arrow_back
            </span>
            Back to Product
          </Link>

          <nav className="breadcrumbs jp-breadcrumbs" aria-label="Breadcrumb">
            <Link href="/">Home</Link>
            <span aria-hidden="true">/</span>
            <Link href="/categories">Catalog</Link>
            {category ? (
              <>
                <span aria-hidden="true">/</span>
                <Link href={`/category/${category.slug}`}>{category.name}</Link>
              </>
            ) : null}
            <span aria-hidden="true">/</span>
            <span>Inquiry</span>
          </nav>
        </div>

        <div className="jp-product-lower">
          <div className="panel-card">
            <h2>Attached Item</h2>
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 16,
                marginBottom: 18,
              }}
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={firstImage?.sizes?.card?.url || imgSrc}
                alt={firstImage?.alt || product.name}
                width={104}
                height={104}
                style={{
                  width: 104,
                  height: 104,
                  objectFit: 'cover',
                  borderRadius: 12,
                  border: '1px solid var(--teal-border, #e2e8f0)',
                  flexShrink: 0,
                }}
              />
              <div style={{ minWidth: 0 }}>
                {brand ? <span className="enq-modal-brand">{brand.name}</span> : null}
                <h3 style={{ margin: '2px 0 4px', fontSize: 19 }}>
                  <Link href={`/product/${product.slug}`}>{product.name}</Link>
                </h3>
                {product.shortSpec ? (
                  <p style={{ margin: 0, fontSize: 14, color: 'var(--muted)' }}>
                    {product.shortSpec}
                  </p>
                ) : null}
              </div>
            </div>

            {sizeOptions.length > 0 ? (
              <div className="jp-size-chips" style={{ marginBottom: 14 }}>
                {sizeOptions.map((row, idx) => (
                  <div key={`${row.size}-${idx}`} className="jp-size-chip">
                    <strong>{row.size}</strong>
                    <span>
                      {!settings.showPriceTag
                        ? 'Enquire for rate'
                        : product.callForRate || row.rate == null
                          ? 'Call for rate'
                          : `₹${row.rate} ${row.unit}`}
                    </span>
                    <small style={{ color: row.inStock ? '#15803d' : '#b91c1c', fontWeight: 600 }}>
                      {row.inStock ? 'In stock' : 'Out of stock'}
                    </small>
                  </div>
                ))}
              </div>
            ) : null}

            <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
              <Link className="btn btn-white btn-sm" href={`/product/${product.slug}`}>
                View Product Details
              </Link>
              <Link className="btn btn-white btn-sm" href="/categories">
                Continue Shopping
              </Link>
            </div>
          </div>

          <div className="panel-card panel-card--blush">
            <h2>Enquire Now</h2>
            <QuickEnquiryForm
              callForRate={Boolean(product.callForRate)}
              primaryPhone={primaryYard?.phone ?? null}
              primaryWhatsapp={primaryYard?.whatsapp ?? null}
              productId={product.id}
              productName={product.name}
              sizes={sizeOptions}
            />
          </div>
        </div>
      </div>
    </section>
  )
}
