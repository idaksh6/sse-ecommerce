import React from 'react'

import {
  ProductCard,
  type ProductAccentColor,
  type ProductCardVariant,
} from '@/components/catalogue/ProductCard'
import type { Product } from '@/payload-types'

type ProductShelfSectionProps = {
  id: string
  titleId: string
  title: string
  subtitle: string
  sectionTone: 'jade' | 'blush' | 'pistachio'
  variant: ProductCardVariant
  products: Product[]
  whatsappPhone?: string | null
  accentCycle?: ProductAccentColor[]
}

const DEFAULT_ACCENTS: ProductAccentColor[] = ['teal', 'pine', 'terra', 'olive']

export function ProductShelfSection({
  id,
  titleId,
  title,
  subtitle,
  sectionTone,
  variant,
  products,
  whatsappPhone,
  accentCycle = DEFAULT_ACCENTS,
}: ProductShelfSectionProps) {
  if (products.length === 0) return null

  return (
    <section className={`section section--${sectionTone}`} id={id} aria-labelledby={titleId}>
      <div className="container">
        <header className="section-head">
          <h2 id={titleId}>{title}</h2>
          <p>{subtitle}</p>
        </header>
        <div className="prod-grid rail">
          {products.map((product, idx) => (
            <ProductCard
              key={product.id}
              product={product}
              variant={variant}
              accentColor={accentCycle[idx % accentCycle.length]}
              whatsappPhone={whatsappPhone}
            />
          ))}
        </div>
      </div>
    </section>
  )
}
