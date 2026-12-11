import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import React from 'react'

import { CategorySidebar } from '@/components/catalogue/CategorySidebar'
import { ProductList } from '@/components/catalogue/ProductList'
import { JsonLd } from '@/components/seo/JsonLd'
import {
  getCategoryBySlug,
  getPublicSiteSettings,
  listBrands,
  listCategories,
  queryProducts,
} from '@/lib/catalogue'
import { buildCategoryJsonLd } from '@/lib/jsonld'
import { parseProductFilterParams, type RawSearchParams } from '@/lib/search-params'
import { buildCategoryMetadata } from '@/lib/seo'

export const dynamic = 'force-dynamic'

type PageProps = {
  params: Promise<{ slug: string }>
  searchParams: Promise<RawSearchParams>
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>
}): Promise<Metadata> {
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
  const [brands, allCategories, products, settings] = await Promise.all([
    listBrands(),
    listCategories(),
    queryProducts({ ...query, categorySlug: category.slug }),
    getPublicSiteSettings(),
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
  const primaryYard = settings.yards[0]

  return (
    <>
      <JsonLd data={buildCategoryJsonLd(category, parentCategory)} />

      <section className="inner-hero">
        <div className="container">
          <nav className="breadcrumbs" aria-label="Breadcrumb">
            <Link href="/">Home</Link>
            <span aria-hidden="true">/</span>
            <Link href="/categories">All Categories</Link>
            {parentCategory ? (
              <>
                <span aria-hidden="true">/</span>
                <Link href={`/category/${parentCategory.slug}`}>{parentCategory.name}</Link>
              </>
            ) : null}
            <span aria-hidden="true">/</span>
            <span>{category.name}</span>
          </nav>

          <h1>{category.name}</h1>

          {subcategories.length > 0 ? (
            <div className="subcat-pills">
              {subcategories.map((sub) => (
                <Link className="pill-link" href={`/category/${sub.slug}`} key={sub.id}>
                  {sub.name}
                </Link>
              ))}
            </div>
          ) : null}
        </div>
      </section>

      <section className="section section--cream">
        <div className="container cat-layout">
          <CategorySidebar
            action={`/category/${category.slug}`}
            activeCategoryId={category.id}
            activeParentId={parentId}
            activeSlug={category.slug}
            brands={brands}
            categories={allCategories}
            values={values}
          />

          <div className="cat-main">
            <div className="cat-main-head">
              <div className="cat-main-title-wrap">
                <h2 className="cat-main-title">{category.name}</h2>
                <span className="cat-main-count">
                  {products.totalDocs} {products.totalDocs === 1 ? 'product' : 'products'}
                </span>
              </div>
            </div>

            <ProductList
              basePath={`/category/${category.slug}`}
              queryParams={values}
              result={products}
              whatsappPhone={primaryYard?.whatsapp || primaryYard?.phone}
            />
          </div>
        </div>
      </section>
    </>
  )
}
