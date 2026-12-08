import type { Metadata } from 'next'
import Link from 'next/link'
import React from 'react'

import { listCategories } from '@/lib/catalogue'
import { buildAbsoluteUrl } from '@/lib/seo'

export const dynamic = 'force-dynamic'

export function generateMetadata(): Metadata {
  const canonical = buildAbsoluteUrl('/categories')
  return {
    title: 'Product Categories | SSE Hardware',
    description: 'Browse all borewell, MS & GI collar, PVC pipe, and plumbing categories.',
    alternates: { canonical },
    openGraph: {
      title: 'Product Categories | SSE Hardware',
      description: 'Browse all borewell, MS & GI collar, PVC pipe, and plumbing categories.',
      url: canonical,
      type: 'website',
    },
  }
}

export default async function CategoriesPage() {
  const categories = await listCategories()
  const topLevel = categories.filter((c) => !c.parent)
  const childrenByParent = new Map<number, typeof categories>()

  for (const cat of categories) {
    if (!cat.parent) continue
    const parentId = typeof cat.parent === 'object' ? cat.parent.id : cat.parent
    const list = childrenByParent.get(parentId) ?? []
    list.push(cat)
    childrenByParent.set(parentId, list)
  }

  return (
    <div>
      <h1>Categories</h1>
      {topLevel.length === 0 ? (
        <p>No categories added yet.</p>
      ) : (
        <ul>
          {topLevel.map((cat) => {
            const children = childrenByParent.get(cat.id) ?? []
            return (
              <li key={cat.id}>
                <Link href={`/category/${cat.slug}`}>{cat.name}</Link>
                {children.length > 0 ? (
                  <ul>
                    {children.map((child) => (
                      <li key={child.id}>
                        <Link href={`/category/${child.slug}`}>{child.name}</Link>
                      </li>
                    ))}
                  </ul>
                ) : null}
              </li>
            )
          })}
        </ul>
      )}
    </div>
  )
}
