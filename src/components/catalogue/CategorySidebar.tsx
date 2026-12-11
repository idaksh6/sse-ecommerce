'use client'

import Link from 'next/link'
import React, { useMemo, useState } from 'react'

import type { Brand, Category } from '@/payload-types'

type CategoryNode = Category & { children: Category[] }

type CategorySidebarProps = {
  action: string
  activeSlug: string
  activeParentId: number | null
  activeCategoryId: number
  categories: Category[]
  brands: Brand[]
  values: {
    brand?: string
    size?: string
    inStock?: string
    sort?: string
  }
}

export function CategorySidebar({
  action,
  activeSlug,
  activeParentId,
  activeCategoryId,
  categories,
  brands,
  values,
}: CategorySidebarProps) {
  const [mobileOpen, setMobileOpen] = useState(false)
  const [expandedId, setExpandedId] = useState<number | null>(
    activeParentId ?? activeCategoryId,
  )

  const tree = useMemo<CategoryNode[]>(() => {
    const byParent = new Map<number, Category[]>()
    const tops: Category[] = []

    for (const cat of categories) {
      const pId =
        cat.parent && typeof cat.parent === 'object'
          ? cat.parent.id
          : typeof cat.parent === 'number'
            ? cat.parent
            : null
      if (pId == null) {
        tops.push(cat)
      } else {
        const list = byParent.get(pId) ?? []
        list.push(cat)
        byParent.set(pId, list)
      }
    }

    return tops.map((top) => ({
      ...top,
      children: byParent.get(top.id) ?? [],
    }))
  }, [categories])

  const hasActiveFilters = Boolean(values.brand)

  return (
    <aside className="cat-sidebar" aria-label="Category & product filters">
      <button
        type="button"
        className="cat-sidebar-mobile-toggle"
        aria-expanded={mobileOpen}
        onClick={() => setMobileOpen((prev) => !prev)}
      >
        <span className="cat-sidebar-mobile-label">
          <span className="ms" aria-hidden="true">
            tune
          </span>
          Categories &amp; Filters
          {hasActiveFilters ? <span className="cat-filter-dot" aria-hidden="true" /> : null}
        </span>
        <span className="ms" aria-hidden="true">
          {mobileOpen ? 'expand_less' : 'expand_more'}
        </span>
      </button>

      <div className={`cat-sidebar-body${mobileOpen ? ' is-open' : ''}`}>
        <div className="cat-sidebar-card">
          <div className="cat-sidebar-head">Category</div>
          <ul className="cat-acc-list">
            {tree.map((cat) => {
              const isSelfActive = cat.slug === activeSlug
              const hasChildActive = cat.children.some((c) => c.slug === activeSlug)
              const isExpanded = expandedId === cat.id

              if (cat.children.length === 0) {
                return (
                  <li key={cat.id} className="cat-acc-item">
                    <Link
                      href={`/category/${cat.slug}`}
                      className={`cat-acc-row${isSelfActive ? ' is-active' : ''}`}
                      onClick={() => setMobileOpen(false)}
                    >
                      <span>{cat.name}</span>
                      <span className="ms cat-acc-chevron" aria-hidden="true">
                        chevron_right
                      </span>
                    </Link>
                  </li>
                )
              }

              return (
                <li key={cat.id} className="cat-acc-item">
                  <button
                    type="button"
                    className={`cat-acc-row${isSelfActive || hasChildActive ? ' is-active' : ''}`}
                    aria-expanded={isExpanded}
                    onClick={() => setExpandedId(isExpanded ? null : cat.id)}
                  >
                    <span>{cat.name}</span>
                    <span className="ms cat-acc-chevron" aria-hidden="true">
                      {isExpanded ? 'expand_more' : 'chevron_right'}
                    </span>
                  </button>

                  {isExpanded ? (
                    <ul className="cat-acc-sub">
                      <li>
                        <Link
                          href={`/category/${cat.slug}`}
                          className={isSelfActive ? 'is-active' : undefined}
                          onClick={() => setMobileOpen(false)}
                        >
                          All {cat.name}
                        </Link>
                      </li>
                      {cat.children.map((sub) => (
                        <li key={sub.id}>
                          <Link
                            href={`/category/${sub.slug}`}
                            className={sub.slug === activeSlug ? 'is-active' : undefined}
                            onClick={() => setMobileOpen(false)}
                          >
                            {sub.name}
                          </Link>
                        </li>
                      ))}
                    </ul>
                  ) : null}
                </li>
              )
            })}
          </ul>
        </div>

        <form action={action} method="GET" className="cat-sidebar-card cat-filter-card">
          <div className="cat-sidebar-head">
            <span>Brands</span>
            {hasActiveFilters ? (
              <Link href={action} className="cat-clear-link">
                Clear
              </Link>
            ) : null}
          </div>

          {values.sort ? <input type="hidden" name="sort" value={values.sort} /> : null}

          <div className="cat-filter-fields">
            <select
              aria-label="Filter by brand"
              defaultValue={values.brand ?? ''}
              name="brand"
              onChange={(e) => e.currentTarget.form?.submit()}
            >
              <option value="">All brands</option>
              {brands.map((b) => (
                <option key={b.id} value={b.slug}>
                  {b.name}
                </option>
              ))}
            </select>
          </div>
        </form>
      </div>
    </aside>
  )
}
