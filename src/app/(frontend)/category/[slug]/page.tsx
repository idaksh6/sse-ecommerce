import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import React from 'react'

import { ProductFilters } from '@/components/catalogue/ProductFilters'
import { ProductList } from '@/components/catalogue/ProductList'
import { JsonLd } from '@/components/seo/JsonLd'
import { getCategoryBySlug, listBrands, listCategories, queryProducts } from '@/lib/catalogue'
import { buildCategoryJsonLd } from '@/lib/jsonld'
import { parseProductFilterParams, type RawSearchParams } from '@/lib/search-params'
import { buildCategoryMetadata } from '@/lib/seo'

export const dynamic = 'force-dynamic'

type PageProps = {
  params: Promise<{ slug: string }>
  searchParams: Promise<RawSearchParams>
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params
  const category = await getCategoryBySlug(slug)
  if (!category) return {}
  return buildCategoryMetadata(category)
}

export default async function CategoryPage({ params, searchParams }: PageProps) {
  const { slug } = await params
  const rawSearch = await searchParams
  const category = await getCategoryBySlug(slug)

  if (!category) notFound()

  const { query, values } = parseProductFilterParams(rawSearch)
  const [brands, allCategories, products] = await Promise.all([
    listBrands(),
    listCategories(),
    queryProducts({ ...query, categorySlug: category.slug }),
  ])

  const subcategories = allCategories.filter((c) => {
    if (!c.parent) return false
    const parentId = typeof c.parent === 'object' ? c.parent.id : c.parent
    return parentId === category.id
  })

  const parentId =
    category.parent && typeof category.parent === 'object'
      ? category.parent.id
      : typeof category.parent === 'number'
        ? category.parent
        : null
  const parentCategory = parentId ? (allCategories.find((c) => c.id === parentId) ?? null) : null

  return (
    <div>
      <JsonLd data={buildCategoryJsonLd(category, parentCategory)} />
      <p>
        <Link href="/categories">All Categories</Link>
      </p>
      <h1>{category.name}</h1>

      {subcategories.length > 0 ? (
        <ul>
          {subcategories.map((sub) => (
            <li key={sub.id}>
              <Link href={`/category/${sub.slug}`}>{sub.name}</Link>
            </li>
          ))}
        </ul>
      ) : null}

      <ProductFilters action={`/category/${category.slug}`} brands={brands} values={values} />
      <ProductList
        basePath={`/category/${category.slug}`}
        queryParams={values}
        result={products}
      />
    </div>
  )
}
