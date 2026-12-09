import Link from 'next/link'
import React from 'react'

import type { Brand } from '@/payload-types'

type ProductFiltersProps = {
  action: string
  brands: Brand[]
  showSearch?: boolean
  values: {
    q?: string
    brand?: string
    size?: string
    inStock?: string
    sort?: string
  }
}

export function ProductFilters({ action, brands, showSearch, values }: ProductFiltersProps) {
  return (
    <form action={action} className="filters" method="GET">
      {showSearch ? (
        <label>
          Search
          <input
            defaultValue={values.q ?? ''}
            name="q"
            placeholder="Name, spec, tag..."
            type="search"
          />
        </label>
      ) : null}

      <label>
        Brand
        <select defaultValue={values.brand ?? ''} name="brand">
          <option value="">All brands</option>
          {brands.map((b) => (
            <option key={b.id} value={b.slug}>
              {b.name}
            </option>
          ))}
        </select>
      </label>

      <label>
        Size
        <input defaultValue={values.size ?? ''} name="size" placeholder="e.g. 6 inch" type="text" />
      </label>

      <label>
        Stock
        <select defaultValue={values.inStock ?? ''} name="inStock">
          <option value="">All</option>
          <option value="true">In stock only</option>
          <option value="false">Out of stock only</option>
        </select>
      </label>

      <label>
        Sort
        <select defaultValue={values.sort ?? 'newest'} name="sort">
          <option value="newest">Newest</option>
          <option value="name">Name (A–Z)</option>
          <option value="featured">Featured</option>
        </select>
      </label>

      <div className="filter-actions">
        <button className="btn btn-orange btn-sm" type="submit">
          Apply
        </button>
        <Link className="btn btn-white btn-sm" href={action}>
          Reset
        </Link>
      </div>
    </form>
  )
}
