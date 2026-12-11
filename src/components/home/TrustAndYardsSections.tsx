import Link from 'next/link'
import React from 'react'

import type {
  PublicAuthorizedBrandsContent,
  PublicSiteSettings,
  PublicVisitYardsBanner,
  PublicWhySse,
  PublicYardSupportCta,
} from '@/lib/catalogue'
import { buildTelLink, buildWhatsAppLink } from '@/lib/contact-links'
import type { Brand, Media } from '@/payload-types'

const DEFAULT_WHY_ITEMS = [
  {
    title: 'Same-day Dispatch',
    description: 'Rapid transport across Mysore, Mandya and Hassan districts directly to your rig.',
    icon: 'local_shipping',
  },
  {
    title: 'Assured Quality',
    description: 'Factory mill-test certified pipes with strict wall thickness and tensile guarantees.',
    icon: 'verified',
  },
  {
    title: 'Trusted Brands',
    description: 'Authorized direct stockist for top ISI-compliant pipe and pump systems.',
    icon: 'workspace_premium',
  },
  {
    title: 'Dedicated Support',
    description: 'Practical depth sizing and technical estimation for drillers and property owners.',
    icon: 'support_agent',
  },
]

const WHY_CARD_THEMES = [
  { iconClass: 'ic--orange', borderClass: 'bd--teal' },
  { iconClass: 'ic--teal', borderClass: 'bd--teal' },
  { iconClass: 'ic--olive', borderClass: 'bd--olive' },
  { iconClass: 'ic--terra', borderClass: 'bd--clay' },
] as const

const FALLBACK_BRAND_LOGOS: Array<{ match: string; src: string }> = [
  { match: 'tata', src: '/images/brand-1.jpg' },
  { match: 'surya', src: '/images/brand-2.jpg' },
  { match: 'finolex', src: '/images/brand-3.jpg' },
  { match: 'svp', src: '/images/brand-4.jpg' },
  { match: 'mascot', src: '/images/brand-5.jpg' },
  { match: 'lotus', src: '/images/brand-6.jpg' },
  { match: 'gupta', src: '/images/brand-7.jpg' },
  { match: 'emgee', src: '/images/brand-12-1.jpg' },
  { match: 'jain', src: '/images/brand-13-1.jpg' },
  { match: 'rk', src: '/images/brand-14-1.jpg' },
]

const BRAND_ACCENTS = [
  { border: 'bd--teal', dot: 'dot--teal' },
  { border: 'bd--clay', dot: 'dot--terra' },
  { border: 'bd--teal', dot: 'dot--pine' },
  { border: 'bd--olive', dot: 'dot--olive' },
  { border: 'bd--sand', dot: 'dot--orange' },
] as const

function resolveBrandLogo(brand: Brand): string | null {
  const media =
    typeof brand.logo === 'object' && brand.logo !== null ? (brand.logo as Media) : null
  if (media?.sizes?.thumbnail?.url || media?.url) {
    return media.sizes?.thumbnail?.url || media.url || null
  }
  const haystack = `${brand.slug} ${brand.name}`.toLowerCase()
  return FALLBACK_BRAND_LOGOS.find((entry) => haystack.includes(entry.match))?.src ?? null
}

export function WhySseSection({ content }: { content?: PublicWhySse | null }) {
  const chip = content?.chip || 'Trade authority & reliability'
  const heading = content?.heading || 'Why SSE Hardware?'
  const subtitle =
    content?.subtitle ||
    'Direct supplier for drillers, agriculturists and civil infrastructure contracts.'
  const items = content?.items && content.items.length > 0 ? content.items : DEFAULT_WHY_ITEMS

  return (
    <section className="section section--mint" id="why" aria-labelledby="why-title">
      <div className="container">
        <header className="section-head">
          <span className="chip chip--pine">{chip}</span>
          <h2 id="why-title">{heading}</h2>
          <p>{subtitle}</p>
        </header>
        <div className="why-grid">
          {items.map((item, idx) => {
            const theme = WHY_CARD_THEMES[idx % WHY_CARD_THEMES.length]
            return (
              <article key={`${item.title}-${idx}`} className={`why-card ${theme.borderClass}`}>
                <span className={`why-icon ${theme.iconClass}`}>
                  <span className="ms" aria-hidden="true">
                    {item.icon || 'verified'}
                  </span>
                </span>
                <h3>{item.title}</h3>
                <p>{item.description}</p>
              </article>
            )
          })}
        </div>
      </div>
    </section>
  )
}

export function AuthorizedBrandsSection({
  brands,
  content,
}: {
  brands: Brand[]
  content?: PublicAuthorizedBrandsContent | null
}) {
  if (brands.length === 0) return null

  const heading = content?.heading || 'Authorized Brands'
  const subtitle = content?.subtitle || '100% genuine · ISI certified partners'

  return (
    <section className="section section--gold" id="brands" aria-labelledby="brands-title">
      <div className="container">
        <header className="section-head">
          <h2 id="brands-title">{heading}</h2>
          <p className="mono-sub">{subtitle}</p>
        </header>
        <ul className="brand-grid">
          {brands.map((brand, idx) => {
            const accent = BRAND_ACCENTS[idx % BRAND_ACCENTS.length]
            const logoSrc = resolveBrandLogo(brand)
            return (
              <li key={brand.id} className={`brand-card ${accent.border}`}>
                <span className={`dot ${accent.dot}`} aria-hidden="true" />
                <Link
                  href={`/search?q=${encodeURIComponent(brand.name)}`}
                  aria-label={`Browse ${brand.name} products`}
                  className="brand-card-link"
                >
                  {logoSrc ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={logoSrc}
                      width={300}
                      height={150}
                      alt={brand.name}
                      loading="lazy"
                    />
                  ) : (
                    <span className="brand-card-name">{brand.name}</span>
                  )}
                </Link>
              </li>
            )
          })}
        </ul>
      </div>
    </section>
  )
}

export function YardSupportCta({
  settings,
  content,
}: {
  settings: PublicSiteSettings
  content?: PublicYardSupportCta | null
}) {
  const primaryYard = settings.yards[0]
  const phone = primaryYard?.phone || '9449775846'
  const telHref = buildTelLink(phone) || 'tel:+919449775846'
  const waHref =
    buildWhatsAppLink({
      phone: primaryYard?.whatsapp || phone,
      customText: 'Hello SSE Hardware, I need ton quantity / custom cutting',
    }) ||
    'https://wa.me/919449775846?text=Hello%20SSE%20Hardware%2C%20I%20need%20ton%20quantity%20%2F%20custom%20cutting'

  const chip = content?.chip || 'Yard support'
  const heading = content?.heading || 'Need Ton Quantity or Custom Cutting?'
  const subtitle =
    content?.subtitle || 'Talk to our yard supervisor for ton rates & same-day loading'

  return (
    <div className="cta-wrap">
      <div className="container">
        <section className="cta" aria-labelledby="cta-title">
          <div className="cta-left">
            <span className="cta-icon">
              <span className="ms" aria-hidden="true">
                call
              </span>
            </span>
            <div className="cta-copy">
              <span className="chip chip--terra">{chip}</span>
              <h2 id="cta-title">{heading}</h2>
              <p>{subtitle}</p>
            </div>
          </div>
          <div className="btn-row cta-actions">
            <a className="btn btn-wa" href={waHref} target="_blank" rel="noopener noreferrer">
              <span className="ms" aria-hidden="true">
                chat
              </span>
              WhatsApp
            </a>
            <a className="btn btn-white" href={telHref}>
              <span className="ms" aria-hidden="true">
                call
              </span>
              Call Yard
            </a>
          </div>
        </section>
      </div>
    </div>
  )
}

export function VisitYardsBanner({
  settings,
  content,
}: {
  settings: PublicSiteSettings
  content?: PublicVisitYardsBanner | null
}) {
  const primaryYard = settings.yards[0]
  const phone = primaryYard?.phone || '9449775846'
  const telHref = buildTelLink(phone) || 'tel:+919449775846'
  const waHref =
    buildWhatsAppLink({
      phone: primaryYard?.whatsapp || phone,
      customText: 'Hello SSE Hardware, I would like to visit the yard',
    }) ||
    'https://wa.me/919449775846?text=Hello%20SSE%20Hardware%2C%20I%20would%20like%20to%20visit%20the%20yard'

  const yardLocationsLabel =
    content?.locationLabel ||
    (settings.yards.length > 0
      ? settings.yards.map((y) => y.name).join(' · ')
      : 'K.R. Nagar · Mysore')

  const imageSrc = content?.imageUrl || '/images/yard.jpg'
  const imageAlt =
    content?.imageAlt || 'SSE Hardware yard with stacked casing pipes ready for dispatch'
  const heading = content?.heading || 'Visit Our Yards – Stock Ready to Dispatch'
  const subtitle =
    content?.subtitle ||
    'MS & GI casing, collars and PVC under one roof. Talk to the yard for ton rates and same-day loading.'

  return (
    <section className="yard" aria-labelledby="yard-title">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        className="yard-img"
        src={imageSrc}
        width={1280}
        height={720}
        alt={imageAlt}
        loading="lazy"
      />
      <div className="container yard-inner">
        <div className="yard-copy">
          <span className="chip chip--pine">
            <span className="ms" aria-hidden="true">
              location_on
            </span>
            {yardLocationsLabel}
          </span>
          <h2 id="yard-title">{heading}</h2>
          <p>{subtitle}</p>
          <div className="btn-row">
            <a className="btn btn-orange" href={waHref} target="_blank" rel="noopener noreferrer">
              <span className="ms" aria-hidden="true">
                chat
              </span>
              Enquiry Now
            </a>
            <a className="btn btn-white" href={telHref}>
              <span className="ms" aria-hidden="true">
                call
              </span>
              Call Yard
            </a>
          </div>
        </div>
      </div>
    </section>
  )
}
