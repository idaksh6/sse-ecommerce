import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import React from 'react'

import { AddToCartForm } from '@/components/cart/AddToCartForm'
import { ProductGallery } from '@/components/catalogue/ProductGallery'
import { JsonLd } from '@/components/seo/JsonLd'
import { isSizeAvailable } from '@/lib/cart'
import { getProductBySlug, getPublicSiteSettings } from '@/lib/catalogue'
import { buildTelLink, buildWhatsAppLink } from '@/lib/contact-links'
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
  const primaryPhone = primaryYard?.phone || '9449775846'
  const telHref = buildTelLink(primaryPhone) || 'tel:9449775846'
  const waHref =
    buildWhatsAppLink({
      phone: primaryYard?.whatsapp || primaryPhone,
      productName: product.name,
      size: product.sizes[0]?.size,
      qty: 1,
    }) ||
    `https://wa.me/919449775846?text=${encodeURIComponent(`Hello SSE Hardware, I would like to enquire about ${product.name}`)}`
  const sizeOptions = product.sizes.map((row) => ({
    size: row.size,
    classOrThickness: row.classOrThickness,
    rate: row.rate,
    unit: row.unit,
    inStock: isSizeAvailable(product.inStock, row.inStock),
  }))

  const primaryImage = images[0]
  const mainImgSrc =
    primaryImage?.sizes?.large?.url ||
    primaryImage?.sizes?.card?.url ||
    primaryImage?.url ||
    '/images/cat-essentials.jpg'

  const galleryImages =
    images.length > 0
      ? images
          .filter((img) => Boolean(img.url))
          .map((img) => ({
            id: img.id,
            src: img.sizes?.large?.url || img.sizes?.card?.url || img.url!,
            thumbSrc: img.sizes?.card?.url || img.url!,
            alt: img.alt || product.name,
          }))
      : [{ id: 'fallback', src: mainImgSrc, thumbSrc: mainImgSrc, alt: product.name }]

  return (
    <>
      <JsonLd data={buildProductJsonLd(product, category, parentCategory)} />

      <section className="section section--cream jp-product-section">
        <div className="container">
          <div className="jp-product-topbar">
            <Link
              href={category ? `/category/${category.slug}` : '/categories'}
              className="jp-back-link"
            >
              <span className="ms" aria-hidden="true">
                arrow_back
              </span>
              Back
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
              <span>{product.name}</span>
            </nav>
          </div>

          <div className="jp-product-hero">
            <ProductGallery images={galleryImages} />

            <div className="jp-product-summary">
              <h1 className="jp-product-title">{product.name}</h1>

              <div className="jp-product-meta">
                {brand ? <span className="jp-product-brand">{brand.name}</span> : null}
                <span
                  className={`meta-badge ${product.inStock ? 'meta-badge--stock' : 'meta-badge--out'}`}
                >
                  {product.inStock ? 'In stock' : 'Out of stock'}
                </span>
              </div>

              <hr className="jp-divider" />

              {sizeOptions.length > 0 ? (
                <div className="jp-size-chips" aria-label="Available sizes">
                  {sizeOptions.map((row, idx) => (
                    <div key={`${row.size}-${idx}`} className="jp-size-chip">
                      <strong>{row.size}</strong>
                      {row.classOrThickness ? <small>{row.classOrThickness}</small> : null}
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

              <div className="jp-action-panel">
                <AddToCartForm
                  callForRate={Boolean(product.callForRate)}
                  name={product.name}
                  productId={product.id}
                  sizes={sizeOptions}
                  slug={product.slug}
                />
                <div className="jp-secondary-actions">
                  <Link href={`/inquiry?product=${product.slug}`} className="btn btn-teal jp-inquire-jump">
                    Enquire Now
                  </Link>
                  <a
                    href={waHref}
                    className="btn btn-wa"
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    Enquire on WhatsApp
                  </a>
                  <a href={telHref} className="btn btn-white">
                    Call {primaryPhone}
                  </a>
                </div>
              </div>

              {product.shortSpec ? (
                <p className="jp-product-desc">{product.shortSpec}</p>
              ) : null}

              {product.tags?.length ? (
                <div className="meta-badges">
                  {product.tags.map((tag) => (
                    <span key={tag} className="meta-badge">
                      {tag}
                    </span>
                  ))}
                </div>
              ) : null}
            </div>
          </div>

          <div className="panel-card" style={{ marginBottom: 24 }}>
            <h2>{settings.showPriceTag ? 'Sizes & Rates' : 'Available Sizes'}</h2>
            <div className="table-scroll">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>Size</th>
                    <th>Class / Thickness</th>
                    {settings.showPriceTag ? <th>Rate</th> : null}
                    <th>Unit</th>
                    <th>Stock</th>
                  </tr>
                </thead>
                <tbody>
                  {product.sizes.map((row, idx) => (
                    <tr key={row.id ?? idx}>
                      <td>{row.size}</td>
                      <td>{row.classOrThickness || '—'}</td>
                      {settings.showPriceTag ? (
                        <td className="rate-cell">
                          {product.callForRate || row.rate == null
                            ? 'Call for rate'
                            : `₹${row.rate}`}
                        </td>
                      ) : null}
                      <td>{row.unit}</td>
                      <td>
                        <span
                          className={`meta-badge ${isSizeAvailable(product.inStock, row.inStock) ? 'meta-badge--stock' : 'meta-badge--out'}`}
                        >
                          {isSizeAvailable(product.inStock, row.inStock) ? 'In stock' : 'Out of stock'}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          <div className="jp-disclaimer">
            <h3>DISCLAIMER</h3>
            <p>
              Every effort is made to maintain accuracy of all product specifications, sizes, and
              availability. However, actual manufacturer packaging and yard stock may vary. Please
              confirm current rates and stock with SSE Hardware before dispatch.
            </p>
          </div>
        </div>
      </section>
    </>
  )
}
