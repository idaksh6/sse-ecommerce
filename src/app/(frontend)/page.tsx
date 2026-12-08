import type { Metadata } from 'next'
import Link from 'next/link'
import React from 'react'

import { JsonLd } from '@/components/seo/JsonLd'
import { listBrands, listCategories, getPublicSiteSettings, queryProducts } from '@/lib/catalogue'
import { buildHomeJsonLd } from '@/lib/jsonld'
import { buildAbsoluteUrl } from '@/lib/seo'

export const dynamic = 'force-dynamic'

export function generateMetadata(): Metadata {
  return {
    alternates: { canonical: buildAbsoluteUrl('/') },
  }
}

export default async function HomePage() {
  const [categories, brands, featured, settings] = await Promise.all([
    listCategories(),
    listBrands({ authorizedOnly: true }),
    queryProducts({ featured: true, limit: 6 }),
    getPublicSiteSettings(),
  ])

  const topCategories = categories.filter((c) => !c.parent)

  return (
    <div>
      <JsonLd data={buildHomeJsonLd(settings)} />
      <h1>{settings.companyName}</h1>
      <p>Plain backend test pages (final design will be applied after approval).</p>

      <form action="/search" method="GET" className="filters">
        <label>
          Search products
          <input name="q" placeholder="Pipe, collar, borewell..." type="search" />
        </label>
        <button type="submit">Search</button>
      </form>

      <section>
        <h2>
          Categories (<Link href="/categories">view all</Link>)
        </h2>
        {topCategories.length === 0 ? (
          <p>No categories yet.</p>
        ) : (
          <ul>
            {topCategories.map((cat) => (
              <li key={cat.id}>
                <Link href={`/category/${cat.slug}`}>{cat.name}</Link>
              </li>
            ))}
          </ul>
        )}
      </section>

      <section>
        <h2>Featured Products</h2>
        {featured.docs.length === 0 ? (
          <p>No featured published products yet.</p>
        ) : (
          <ul>
            {featured.docs.map((p) => (
              <li key={p.id}>
                <Link href={`/product/${p.slug}`}>{p.name}</Link>
                {p.shortSpec ? ` — ${p.shortSpec}` : ''}
              </li>
            ))}
          </ul>
        )}
      </section>

      <section>
        <h2>Authorized Brands</h2>
        {brands.length === 0 ? (
          <p>No authorized brands yet.</p>
        ) : (
          <ul>
            {brands.map((b) => (
              <li key={b.id}>{b.name}</li>
            ))}
          </ul>
        )}
      </section>

      {settings.yards.length > 0 ? (
        <section>
          <h2>Yards</h2>
          <ul>
            {settings.yards.map((y, idx) => (
              <li key={y.id ?? idx}>
                <strong>{y.name}</strong>: {y.address} ({y.phone})
              </li>
            ))}
          </ul>
        </section>
      ) : null}
    </div>
  )
}
