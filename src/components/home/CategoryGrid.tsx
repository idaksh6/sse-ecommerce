import Link from 'next/link'
import React from 'react'

import type { Category, Media } from '@/payload-types'

type CategoryTheme = {
  color: 'teal' | 'pine' | 'terra' | 'olive' | 'slate' | 'rust'
  tag: string
  subtitle: string
  fallbackImg: string
}

const THEME_BY_KEYWORD: Array<{ match: string; theme: CategoryTheme }> = [
  {
    match: 'ms-casing',
    theme: {
      color: 'teal',
      tag: 'Heavy',
      subtitle: 'Heavy duty 7" & 8" lines',
      fallbackImg: '/images/cat-ms-casing.jpg',
    },
  },
  {
    match: 'gi-casing',
    theme: {
      color: 'pine',
      tag: 'Rust free',
      subtitle: 'Hot-dip galvanized',
      fallbackImg: '/images/cat-gi-casing.jpg',
    },
  },
  {
    match: 'collar',
    theme: {
      color: 'terra',
      tag: 'Coupling',
      subtitle: 'Precision threaded',
      fallbackImg: '/images/cat-collars.jpg',
    },
  },
  {
    match: 'pvc',
    theme: {
      color: 'olive',
      tag: 'IS 12818',
      subtitle: 'Rigid high-pressure',
      fallbackImg: '/images/cat-pvc.jpg',
    },
  },
  {
    match: 'fitting',
    theme: {
      color: 'slate',
      tag: 'Fittings',
      subtitle: 'Elbows, tees & sockets',
      fallbackImg: '/images/cat-fittings.jpg',
    },
  },
  {
    match: 'essential',
    theme: {
      color: 'rust',
      tag: 'Yard',
      subtitle: 'Flanges, shoes & bits',
      fallbackImg: '/images/cat-essentials.jpg',
    },
  },
]

const ROTATING_COLORS: CategoryTheme['color'][] = [
  'teal',
  'pine',
  'terra',
  'olive',
  'slate',
  'rust',
]

function resolveTheme(cat: Category, index: number): CategoryTheme {
  const haystack = `${cat.slug} ${cat.name}`.toLowerCase()
  const matched = THEME_BY_KEYWORD.find((entry) => haystack.includes(entry.match))
  if (matched) return matched.theme

  return {
    color: ROTATING_COLORS[index % ROTATING_COLORS.length],
    tag: 'Stocked',
    subtitle: 'Ready for site dispatch',
    fallbackImg: '/images/cat-essentials.jpg',
  }
}

function resolveImageUrl(cat: Category, fallback: string): string {
  const media = typeof cat.image === 'object' && cat.image !== null ? (cat.image as Media) : null
  return media?.sizes?.card?.url || media?.url || fallback
}

export function CategoryGrid({ categories }: { categories: Category[] }) {
  const topCategories = categories.filter((c) => !c.parent)

  return (
    <section className="section section--cream" id="categories" aria-labelledby="cat-title">
      <div className="container">
        <header className="section-head">
          <h2 id="cat-title">Shop by Category</h2>
          <p>Fabricated steel, casings and plumbing lines</p>
        </header>

        {topCategories.length === 0 ? (
          <p className="cat-empty">
            Categories are being updated. <Link href="/categories">Browse all categories</Link>.
          </p>
        ) : (
          <div className="cat-grid rail">
            {topCategories.slice(0, 6).map((cat, index) => {
              const theme = resolveTheme(cat, index)
              const imgSrc = resolveImageUrl(cat, theme.fallbackImg)
              return (
                <Link
                  key={cat.id}
                  className={`cat-card cat--${theme.color}`}
                  href={`/category/${cat.slug}`}
                >
                  <span className="cat-media">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={imgSrc}
                      width={1024}
                      height={1024}
                      alt={cat.name}
                      loading="lazy"
                    />
                    <span className="tag tag--white">{theme.tag}</span>
                  </span>
                  <span className="cat-label">
                    <strong>{cat.name}</strong>
                    <small>{theme.subtitle}</small>
                  </span>
                </Link>
              )
            })}
          </div>
        )}
      </div>
    </section>
  )
}
