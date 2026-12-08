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

  return (
    <div>
      <JsonLd data={buildProductJsonLd(product, category, parentCategory)} />
      <p>
        <Link href="/categories">Categories</Link>
        {category ? (
          <>
            {' / '}
            <Link href={`/category/${category.slug}`}>{category.name}</Link>
          </>
        ) : null}
      </p>

      <h1>{product.name}</h1>
      {product.shortSpec ? <p>{product.shortSpec}</p> : null}

      <ul>
        {brand ? (
          <li>
            <strong>Brand:</strong> {brand.name}
          </li>
        ) : null}
        <li>
          <strong>Availability:</strong> {product.inStock ? 'In stock' : 'Out of stock'}
        </li>
        {product.tags?.length ? (
          <li>
            <strong>Tags:</strong> {product.tags.join(', ')}
          </li>
        ) : null}
      </ul>

      {images.length > 0 ? (
        <div>
          {images.map((img) =>
            img.url ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                alt={img.alt || product.name}
                key={img.id}
                src={img.sizes?.card?.url || img.url}
                width={320}
              />
            ) : null,
          )}
        </div>
      ) : null}

      <h2>Sizes &amp; Rates</h2>
      <table>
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
              <td>
                {product.callForRate || row.rate == null ? 'Call for rate' : `₹${row.rate}`}
              </td>
              <td>{row.unit}</td>
            </tr>
          ))}
        </tbody>
      </table>

      <h2>Add to Enquiry Cart</h2>
      <AddToCartForm
        callForRate={Boolean(product.callForRate)}
        name={product.name}
        productId={product.id}
        sizes={sizeOptions}
        slug={product.slug}
      />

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
  )
}
