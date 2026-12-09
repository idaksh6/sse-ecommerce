import Link from 'next/link'
import React from 'react'

import type { PublicSiteSettings } from '@/lib/catalogue'
import { buildTelLink, buildWhatsAppLink } from '@/lib/contact-links'
import type { Brand, Media } from '@/payload-types'

const WHY_ITEMS = [
  {
    title: 'Same-day Dispatch',
    desc: 'Rapid transport across Mysore, Mandya and Hassan districts directly to your rig.',
    icon: 'local_shipping',
    iconClass: 'ic--orange',
    borderClass: 'bd--teal',
  },
  {
    title: 'Assured Quality',
    desc: 'Factory mill-test certified pipes with strict wall thickness and tensile guarantees.',
    icon: 'verified',
    iconClass: 'ic--teal',
    borderClass: 'bd--teal',
  },
  {
    title: 'Trusted Brands',
    desc: 'Authorized direct stockist for top ISI-compliant pipe and pump systems.',
    icon: 'workspace_premium',
    iconClass: 'ic--olive',
    borderClass: 'bd--olive',
  },
  {
    title: 'Dedicated Support',
    desc: 'Practical depth sizing and technical estimation for drillers and property owners.',
    icon: 'support_agent',
    iconClass: 'ic--terra',
    borderClass: 'bd--clay',
  },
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

export function WhySseSection() {
  return (
    <section className="section section--mint" id="why" aria-labelledby="why-title">
      <div className="container">
        <header className="section-head">
          <span className="chip chip--pine">Trade authority &amp; reliability</span>
          <h2 id="why-title">Why SSE Hardware?</h2>
          <p>Direct supplier for drillers, agriculturists and civil infrastructure contracts.</p>
        </header>
        <div className="why-grid">
          {WHY_ITEMS.map((item) => (
            <article key={item.title} className={`why-card ${item.borderClass}`}>
              <span className={`why-icon ${item.iconClass}`}>
                <span className="ms" aria-hidden="true">
                  {item.icon}
                </span>
              </span>
              <h3>{item.title}</h3>
              <p>{item.desc}</p>
            </article>
          ))}
        </div>
      </div>
    </section>
  )
}

export function AuthorizedBrandsSection({ brands }: { brands: Brand[] }) {
  if (brands.length === 0) return null

  return (
    <section className="section section--gold" id="brands" aria-labelledby="brands-title">
      <div className="container">
        <header className="section-head">
          <h2 id="brands-title">Authorized Brands</h2>
          <p className="mono-sub">100% genuine · ISI certified partners</p>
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

export function YardSupportCta({ settings }: { settings: PublicSiteSettings }) {
  const primaryYard = settings.yards[0]
  const phone = primaryYard?.phone || '9449775846'
  const telHref = buildTelLink(phone) || 'tel:+919449775846'
  const waHref =
    buildWhatsAppLink({
      phone: primaryYard?.whatsapp || phone,
      customText: 'Hello SSE Hardware, I need ton quantity / custom cutting',
    }) ||
    'https://wa.me/919449775846?text=Hello%20SSE%20Hardware%2C%20I%20need%20ton%20quantity%20%2F%20custom%20cutting'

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
              <span className="chip chip--terra">Yard support</span>
              <h2 id="cta-title">Need Ton Quantity or Custom Cutting?</h2>
              <p>Talk to our yard supervisor for ton rates &amp; same-day loading</p>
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

export function VisitYardsBanner({ settings }: { settings: PublicSiteSettings }) {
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
    settings.yards.length > 0
      ? settings.yards.map((y) => y.name).join(' · ')
      : 'K.R. Nagar · Mysore'

  return (
    <section className="yard" aria-labelledby="yard-title">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        className="yard-img"
        src="/images/yard.jpg"
        width={1280}
        height={720}
        alt="SSE Hardware yard with stacked casing pipes ready for dispatch"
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
          <h2 id="yard-title">Visit Our Yards – Stock Ready to Dispatch</h2>
          <p>
            MS &amp; GI casing, collars and PVC under one roof. Talk to the yard for ton rates and
            same-day loading.
          </p>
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
