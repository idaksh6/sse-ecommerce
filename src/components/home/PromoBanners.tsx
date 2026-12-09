import Link from 'next/link'
import React from 'react'

import type { PublicPvcBanner, PublicStripBanner } from '@/lib/catalogue'

function BannerLink({
  href,
  className,
  children,
}: {
  href: string
  className: string
  children: React.ReactNode
}) {
  if (/^https?:\/\//i.test(href)) {
    return (
      <a className={className} href={href} target="_blank" rel="noopener noreferrer">
        {children}
      </a>
    )
  }
  if (href.startsWith('#') || href.startsWith('tel:')) {
    return (
      <a className={className} href={href}>
        {children}
      </a>
    )
  }
  return (
    <Link className={className} href={href}>
      {children}
    </Link>
  )
}

export function StripPromo({ banner }: { banner?: PublicStripBanner | null }) {
  const imageSrc = banner?.imageUrl || '/images/strip.jpg'
  const imageAlt = banner?.imageAlt || ''
  const chip = banner?.chip || 'SSE Hardware'
  const heading = banner?.heading || 'Trusted Borewell Pipes Under One Roof'
  const buttonLabel = banner?.buttonLabel || 'Explore range'
  const buttonLink = banner?.buttonLink || '/categories'

  return (
    <section className="strip" aria-label="SSE Hardware promotion">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        className="strip-img"
        src={imageSrc}
        width={1800}
        height={346}
        alt={imageAlt}
        loading="lazy"
      />
      <div className="container strip-inner">
        <div className="strip-copy">
          <span className="chip chip--teal">{chip}</span>
          <h2>{heading}</h2>
        </div>
        <BannerLink className="btn btn-orange" href={buttonLink}>
          <span className="ms" aria-hidden="true">
            arrow_forward
          </span>
          {buttonLabel}
        </BannerLink>
      </div>
    </section>
  )
}

export function PvcFeatureBanner({
  pvcHref = '/category/pvc-pipes',
  banner,
}: {
  pvcHref?: string
  banner?: PublicPvcBanner | null
}) {
  const imageSrc = banner?.imageUrl || '/images/mid.jpg'
  const imageAlt = banner?.imageAlt || 'Blue PVC pipes and grey fittings'
  const chip = banner?.chip || 'Shop by category'
  const heading = banner?.heading || 'PVC & Casing Pipes'
  const subtitle = banner?.subtitle || 'ISI range for borewell, plumbing & site work'
  const buttonLabel = banner?.buttonLabel || 'View more'
  const buttonLink = banner?.buttonLink || pvcHref

  return (
    <div className="feature-wrap">
      <div className="container">
        <section className="feature" aria-labelledby="feature-title">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            className="feature-img"
            src={imageSrc}
            width={2000}
            height={520}
            alt={imageAlt}
            loading="lazy"
          />
          <div className="feature-copy">
            <span className="chip chip--olive">{chip}</span>
            <h2 id="feature-title">{heading}</h2>
            <p>{subtitle}</p>
            <BannerLink className="btn btn-orange" href={buttonLink}>
              <span className="ms" aria-hidden="true">
                arrow_forward
              </span>
              {buttonLabel}
            </BannerLink>
          </div>
        </section>
      </div>
    </div>
  )
}
