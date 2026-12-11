import type { Metadata } from 'next'
import React from 'react'

import { CategoryGrid } from '@/components/home/CategoryGrid'
import { HeroSlider } from '@/components/home/HeroSlider'
import { ProductShelfSection } from '@/components/home/ProductShelfSection'
import { PvcFeatureBanner, StripPromo } from '@/components/home/PromoBanners'
import {
  AuthorizedBrandsSection,
  VisitYardsBanner,
  WhySseSection,
  YardSupportCta,
} from '@/components/home/TrustAndYardsSections'
import { JsonLd } from '@/components/seo/JsonLd'
import {
  getPublicSiteContent,
  getPublicSiteSettings,
  listBrands,
  listCategories,
  queryProducts,
} from '@/lib/catalogue'
import { buildHomeJsonLd } from '@/lib/jsonld'
import { buildAbsoluteUrl } from '@/lib/seo'
import type { Category, Product } from '@/payload-types'

export const dynamic = 'force-dynamic'

export function generateMetadata(): Metadata {
  return {
    alternates: { canonical: buildAbsoluteUrl('/') },
  }
}

function productCategorySlug(product: Product): string {
  if (typeof product.category === 'object' && product.category !== null) {
    return (product.category as Category).slug || ''
  }
  return ''
}

function hasTag(product: Product, tag: string): boolean {
  return Array.isArray(product.tags) && product.tags.includes(tag as never)
}

function pickShelf(
  allProducts: Product[],
  usedIds: Set<number>,
  primaryMatcher: (p: Product) => boolean,
  secondaryMatcher?: (p: Product) => boolean,
  limit = 4,
): Product[] {
  const picked: Product[] = []
  const addFrom = (items: Product[]) => {
    for (const p of items) {
      if (picked.length >= limit) break
      if (usedIds.has(p.id)) continue
      picked.push(p)
      usedIds.add(p.id)
    }
  }

  addFrom(allProducts.filter(primaryMatcher))
  if (secondaryMatcher && picked.length < limit) {
    addFrom(allProducts.filter(secondaryMatcher))
  }
  if (picked.length < limit) {
    addFrom(allProducts)
  }
  return picked
}

export default async function HomePage() {
  const [categories, brands, catalogueRes, settings, siteContent] = await Promise.all([
    listCategories(),
    listBrands({ authorizedOnly: true }),
    queryProducts({ sort: 'featured', limit: 48 }),
    getPublicSiteSettings(),
    getPublicSiteContent(),
  ])

  const allProducts = catalogueRes.docs
  const primaryYard = settings.yards[0]
  const whatsappPhone = primaryYard?.whatsapp || primaryYard?.phone || '9449775846'

  const collarsSlug =
    categories.find((c) => c.slug.includes('collar'))?.slug ?? 'ms-gi-collars'
  const pvcSlug = categories.find((c) => c.slug.includes('pvc'))?.slug ?? 'pvc-pipes'

  const usedIds = new Set<number>()

  const essentialsProducts = pickShelf(
    allProducts,
    usedIds,
    (p) => {
      const catSlug = productCategorySlug(p)
      return (
        catSlug.includes('casing') ||
        p.slug.includes('flanges') ||
        p.slug.includes('slotted')
      )
    },
    (p) => hasTag(p, 'borewell'),
  )

  const collarProducts = pickShelf(
    allProducts,
    usedIds,
    (p) => productCategorySlug(p).includes('collar') || hasTag(p, 'collar'),
    (p) => productCategorySlug(p).includes('fitting') || hasTag(p, 'fittings'),
  )

  const pvcProducts = pickShelf(
    allProducts,
    usedIds,
    (p) => productCategorySlug(p).includes('pvc') || hasTag(p, 'pvc'),
    (p) => hasTag(p, 'plumbing') || productCategorySlug(p).includes('essential'),
  )

  return (
    <>
      <JsonLd data={buildHomeJsonLd(settings)} />

      <HeroSlider
        whatsappPhone={whatsappPhone}
        collarsHref={`/category/${collarsSlug}`}
        pvcHref={`/category/${pvcSlug}`}
        cmsSlides={siteContent.heroSlides}
      />

      <CategoryGrid categories={categories} />

      <ProductShelfSection
        id="essentials"
        titleId="ess-title"
        title="Borewell Essentials"
        subtitle="Certified pipes and fittings for deep borewell drilling"
        sectionTone="jade"
        variant="accent"
        products={essentialsProducts}
        whatsappPhone={whatsappPhone}
      />

      <StripPromo banner={siteContent.stripBanner} />

      <ProductShelfSection
        id="collars"
        titleId="col-title"
        title="MS & GI Collars"
        subtitle="Heavy threaded couplings ready for borewell and site work"
        sectionTone="blush"
        variant="clay"
        products={collarProducts}
        whatsappPhone={whatsappPhone}
        accentCycle={['terra', 'pine', 'pine', 'olive']}
      />

      <PvcFeatureBanner pvcHref={`/category/${pvcSlug}`} banner={siteContent.pvcBanner} />

      <ProductShelfSection
        id="pvc"
        titleId="pvc-title"
        title="PVC & Plumbing"
        subtitle="Rigid PVC lines and everyday plumbing essentials"
        sectionTone="pistachio"
        variant="olive"
        products={pvcProducts}
        whatsappPhone={whatsappPhone}
        accentCycle={['olive', 'olive', 'olive', 'olive']}
      />

      <WhySseSection content={siteContent.whySse} />

      <AuthorizedBrandsSection brands={brands} content={siteContent.authorizedBrands} />

      <YardSupportCta settings={settings} content={siteContent.yardSupportCta} />

      <VisitYardsBanner settings={settings} content={siteContent.visitYardsBanner} />
    </>
  )
}
