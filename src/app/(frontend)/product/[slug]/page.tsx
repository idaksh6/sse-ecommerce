import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import React from 'react'

import { AddToCartForm } from '@/components/cart/AddToCartForm'
import { QuickEnquiryForm } from '@/components/catalogue/QuickEnquiryForm'
import { JsonLd } from '@/components/seo/JsonLd'
import { getProductBySlug, getPublicSiteSettings } from '@/lib/catalogue'
import { buildProductJsonLd } from '@/lib/jsonld'
import { buildProductMetadata } from '@/lib/seo'

export const dynamic = 'force-dynamic'

type PageProps = {
  params: Promise<{ slug: string }>
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params
  const product = await getProductBySlug(slug)
  if (!product) return {}
  return buildProductMetadata(product)
}

export default async function ProductPage({ params }: PageProps) {
  const { slug } = await params
  const [product, settings] = await Promise.all([
    getProductBySlug(slug),
    getPublicSiteSettings(),
  ])

  if (!product) notFound()

  const category = product.category && typeof product.category === 'object' ? product.category : null
  const parentCategory =
    category?.parent && typeof category.parent === 'object' ? category.parent : null
  const brand = product.brand && typeof product.brand === 'object' ? product.brand : null
  const images = (product.images ?? []).filter((img) => typeof img === 'object')
  const primaryYard = settings.yards[0]
  const sizeOptions = product.sizes.map((row) => ({
    size: row.size,
    classOrThickness: row.classOrThickness,
    rate: row.rate,
    unit: row.unit,
  }))

  const primaryImage = images[0]
  const mainImgSrc =
    primaryImage?.sizes?.large?.url ||
    primaryImage?.sizes?.card?.url ||
    primaryImage?.url ||
    '/images/cat-essentials.jpg'

  return (
    <>
      <JsonLd data={buildProductJsonLd(product, category, parentCategory)} />

      <section className="inner-hero">
        <div className="container">
          <nav className="breadcrumbs" aria-label="Breadcrumb">
            <Link href="/">Home</Link>
            <span aria-hidden="true">/</span>
            <Link href="/categories">Categories</Link>
            {category ? (
              <>
                <span aria-hidden="true">/</span>
                <Link href={`/category/${category.slug}`}>{category.name}</Link>
              </>
            ) : null}
            <span aria-hidden="true">/</span>
            <span>{product.name}</span>
          </nav>

          <h1>{product.name}</h1>
          {product.shortSpec ? <p className="inner-hero-sub">{product.shortSpec}</p> : null}

          <div className="meta-badges" style={{ marginTop: 14 }}>
            {brand ? <span className="meta-badge">Brand: {brand.name}</span> : null}
            <span
              className={`meta-badge ${product.inStock ? 'meta-badge--stock' : 'meta-badge--out'}`}
            >
              Availability: {product.inStock ? 'In stock' : 'Out of stock'}
            </span>
            {product.tags?.length ? (
              <span className="meta-badge">Tags: {product.tags.join(', ')}</span>
            ) : null}
          </div>
        </div>
      </section>

      <section className="section section--cream">
        <div className="container">
          <div className="product-detail-grid">
            <div className="product-gallery">
              <div className="product-main-img">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  alt={primaryImage?.alt || product.name}
                  src={mainImgSrc}
                  width={800}
                  height={600}
                />
              </div>

              {images.length > 1 ? (
                <div className="product-thumbs">
                  {images.map((img) =>
                    img.url ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        alt={img.alt || product.name}
                        key={img.id}
                        src={img.sizes?.card?.url || img.url}
                        width={320}
                        height={240}
                      />
                    ) : null,
                  )}
                </div>
              ) : null}

              <div className="panel-card">
                <h2>Sizes &amp; Rates</h2>
                <div className="table-scroll">
                  <table className="data-table">
                    <thead>
                      <tr>
                        <th>Size</th>
                        <th>Class / Thickness</th>
                        <th>Rate</th>
                        <th>Unit</th>
                      </tr>
                    </thead>
                    <tbody>
                      {product.sizes.map((row, idx) => (
                        <tr key={row.id ?? idx}>
                          <td>{row.size}</td>
                          <td>{row.classOrThickness || '—'}</td>
                          <td className="rate-cell">
                            {product.callForRate || row.rate == null
                              ? 'Call for rate'
                              : `₹${row.rate}`}
                          </td>
                          <td>{row.unit}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>

            <div className="product-info-col">
              <div className="panel-card">
                <h2>Add to Enquiry Cart</h2>
                <AddToCartForm
                  callForRate={Boolean(product.callForRate)}
                  name={product.name}
                  productId={product.id}
                  sizes={sizeOptions}
                  slug={product.slug}
                />
              </div>

              <div className="panel-card panel-card--blush">
                <h2>Quick Enquiry / Direct Contact</h2>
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
        </div>
      </section>
    </>
  )
}
