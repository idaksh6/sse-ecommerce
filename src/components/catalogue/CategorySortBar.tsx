'use client'

import React from 'react'

type CategorySortBarProps = {
  action: string
  values: {
    brand?: string
    size?: string
    inStock?: string
    sort?: string
  }
}

export function CategorySortBar({ action, values }: CategorySortBarProps) {
  return (
    <form action={action} method="GET" className="cat-sort-form">
      {values.brand ? <input type="hidden" name="brand" value={values.brand} /> : null}
      {values.size ? <input type="hidden" name="size" value={values.size} /> : null}
      {values.inStock ? <input type="hidden" name="inStock" value={values.inStock} /> : null}

      <label className="cat-sort-label">
        <span className="sr-only">Sort products</span>
        <select
          aria-label="Sort products"
          className="cat-sort-select"
          defaultValue={values.sort ?? 'newest'}
          name="sort"
          onChange={(e) => e.currentTarget.form?.submit()}
        >
          <option value="featured">Recommended</option>
          <option value="newest">Newest</option>
          <option value="name">Name (A–Z)</option>
        </select>
      </label>
    </form>
  )
}
