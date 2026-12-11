import type { Metadata } from 'next'
import Link from 'next/link'
import React from 'react'

import { QuickEnquiryForm } from '@/components/catalogue/QuickEnquiryForm'
import { getProductBySlug, getPublicSiteSettings } from '@/lib/catalogue'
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

  const primaryYard = settings.yards[0]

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
            <p>Select any product and click Inquire Now to attach it to an inquiry form.</p>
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
            <div className="product-main-img" style={{ marginBottom: 16 }}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={imgSrc}
                alt={firstImage?.alt || product.name}
                width={800}
                height={600}
              />
            </div>

            <div style={{ marginBottom: 14 }}>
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

            {sizeOptions.length > 0 ? (
              <div className="jp-size-chips" style={{ marginBottom: 14 }}>
                {sizeOptions.map((row, idx) => (
                  <div key={`${row.size}-${idx}`} className="jp-size-chip">
                    <span className="jp-size-check" aria-hidden="true">
                      ✓
                    </span>
                    <strong>{row.size}</strong>
                    <span>
                      {!settings.showPriceTag
                        ? 'Enquire for rate'
                        : product.callForRate || row.rate == null
                          ? 'Call for rate'
                          : `₹${row.rate} ${row.unit}`}
                    </span>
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
            <h2>Inquire Now</h2>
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
