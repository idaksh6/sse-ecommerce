'use client'

import Link from 'next/link'
import React, { useCallback, useEffect, useRef, useState } from 'react'

import type { PublicHeroSlide } from '@/lib/catalogue'
import { buildWhatsAppLink } from '@/lib/contact-links'

type HeroSliderProps = {
  whatsappPhone?: string | null
  collarsHref?: string
  pvcHref?: string
  cmsSlides?: PublicHeroSlide[]
}

type SlideCta = {
  label: string
  href: string
  icon: string
  external?: boolean
}

type SlideDef = {
  key: string
  image: string
  alt: string
  chip: string | null
  isPrimaryHeading?: boolean
  titleBefore: string
  titleAccent: string
  titleAfter: string
  lead: string | null
  primaryCta: SlideCta
  secondaryCta: SlideCta | null
  trust: { label: string; dot: 'orange' | 'teal' | 'olive' }[]
}

const TRUST_DOTS: ('orange' | 'teal' | 'olive')[] = ['orange', 'teal', 'olive']

function splitHeadingAccent(
  heading: string,
  accent: string | null,
): { before: string; accent: string; after: string } {
  if (!accent) return { before: heading, accent: '', after: '' }
  const idx = heading.toLowerCase().indexOf(accent.toLowerCase())
  if (idx === -1) return { before: heading, accent: '', after: '' }
  return {
    before: heading.slice(0, idx),
    accent: heading.slice(idx, idx + accent.length),
    after: heading.slice(idx + accent.length),
  }
}

function isExternalHref(href: string): boolean {
  return /^https?:\/\//i.test(href)
}

export function HeroSlider({
  whatsappPhone,
  collarsHref = '/category/ms-gi-collars',
  pvcHref = '/category/pvc-pipes',
  cmsSlides = [],
}: HeroSliderProps) {
  const waGeneral =
    buildWhatsAppLink({
      phone: whatsappPhone || '9449775846',
      customText: 'Hello SSE Hardware, I would like to enquire',
    }) || 'https://wa.me/919449775846?text=Hello%20SSE%20Hardware%2C%20I%20would%20like%20to%20enquire'

  const waCollars =
    buildWhatsAppLink({
      phone: whatsappPhone || '9449775846',
      customText: 'Hello SSE Hardware, I would like to enquire about collars',
    }) ||
    'https://wa.me/919449775846?text=Hello%20SSE%20Hardware%2C%20I%20would%20like%20to%20enquire%20about%20collars'

  const waPvc =
    buildWhatsAppLink({
      phone: whatsappPhone || '9449775846',
      customText: 'Hello SSE Hardware, I would like to enquire about PVC pipes',
    }) ||
    'https://wa.me/919449775846?text=Hello%20SSE%20Hardware%2C%20I%20would%20like%20to%20enquire%20about%20PVC%20pipes'

  const defaultSlides: SlideDef[] = [
    {
      key: 'default-1',
      image: '/images/sse-slide-1.jpg',
      alt: 'Stacked MS and GI casing pipes, blue PVC pipes and threaded collars',
      chip: 'All under one roof',
      isPrimaryHeading: true,
      titleBefore: 'Trusted Borewell ',
      titleAccent: 'MS & GI',
      titleAfter: ' Casing Pipes',
      lead: 'Your trusted destination for Borewell Casing, Collars & PVC Pipes and everyday essentials.',
      primaryCta: { label: 'Enquiry Now', href: waGeneral, icon: 'chat', external: true },
      secondaryCta: { label: 'View range', href: '#categories', icon: 'arrow_forward' },
      trust: [
        { label: 'ISI range', dot: 'orange' },
        { label: 'On-site ready', dot: 'teal' },
        { label: 'WhatsApp enquiry', dot: 'olive' },
      ],
    },
    {
      key: 'default-2',
      image: '/images/sse-slide-2.jpg',
      alt: 'Heavy threaded MS and GI collars ready for site',
      chip: 'Precision fit',
      titleBefore: 'MS & GI ',
      titleAccent: 'Collars',
      titleAfter: ' Ready for Site',
      lead: 'Heavy threaded collars and couplings — stocked for borewell and plumbing works.',
      primaryCta: { label: 'View Collars', href: collarsHref, icon: 'arrow_forward' },
      secondaryCta: { label: 'Enquiry Now', href: waCollars, icon: 'chat', external: true },
      trust: [
        { label: 'Heavy duty', dot: 'orange' },
        { label: 'Threaded ready', dot: 'teal' },
        { label: 'WhatsApp enquiry', dot: 'olive' },
      ],
    },
    {
      key: 'default-3',
      image: '/images/sse-slide-3.jpg',
      alt: 'Rigid PVC pipes for agriculture and domestic plumbing',
      chip: 'Everyday reliability',
      titleBefore: 'PVC Pipes for ',
      titleAccent: 'Every Project',
      titleAfter: '',
      lead: 'Agriculture & domestic plumbing solutions available under one roof with MS & GI casing range.',
      primaryCta: { label: 'View PVC Range', href: pvcHref, icon: 'arrow_forward' },
      secondaryCta: { label: 'Enquiry Now', href: waPvc, icon: 'chat', external: true },
      trust: [
        { label: 'ISI range', dot: 'orange' },
        { label: 'Domestic & agri', dot: 'teal' },
        { label: 'WhatsApp enquiry', dot: 'olive' },
      ],
    },
  ]

  const slides: SlideDef[] =
    cmsSlides.length > 0
      ? cmsSlides.slice(0, 5).map((s, idx) => {
          const split = splitHeadingAccent(s.heading, s.headingAccent)
          const primaryHref = s.primaryButtonLink || waGeneral
          const secondaryHref = s.secondaryButtonLink || ''
          return {
            key: s.id || `cms-${idx}`,
            image: s.imageUrl,
            alt: s.imageAlt,
            chip: s.chip,
            isPrimaryHeading: idx === 0,
            titleBefore: split.before,
            titleAccent: split.accent,
            titleAfter: split.after,
            lead: s.subtitle,
            primaryCta: {
              label: s.primaryButtonLabel || 'Enquiry Now',
              href: primaryHref,
              icon: primaryHref.includes('wa.me') ? 'chat' : 'arrow_forward',
              external: isExternalHref(primaryHref),
            },
            secondaryCta:
              s.secondaryButtonLabel && secondaryHref
                ? {
                    label: s.secondaryButtonLabel,
                    href: secondaryHref,
                    icon: secondaryHref.includes('wa.me') ? 'chat' : 'arrow_forward',
                    external: isExternalHref(secondaryHref),
                  }
                : null,
            trust: s.trustBullets.map((label, bIdx) => ({
              label,
              dot: TRUST_DOTS[bIdx % TRUST_DOTS.length],
            })),
          }
        })
      : defaultSlides

  const [index, setIndex] = useState(0)
  const [paused, setPaused] = useState(false)
  const touchStartX = useRef<number | null>(null)
  const heroRef = useRef<HTMLElement | null>(null)

  const activeIndex = slides.length > 0 ? index % slides.length : 0

  const goTo = useCallback(
    (next: number) => {
      if (slides.length <= 1) return
      setIndex(((next % slides.length) + slides.length) % slides.length)
    },
    [slides.length],
  )

  useEffect(() => {
    if (paused || slides.length <= 1) return
    if (
      typeof window !== 'undefined' &&
      window.matchMedia &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches
    ) {
      return
    }
    const timer = setInterval(() => {
      setIndex((prev) => (prev + 1) % slides.length)
    }, 5000)
    return () => clearInterval(timer)
  }, [paused, slides.length])

  const renderAction = (cta: SlideCta, variant: 'btn-orange' | 'btn-white', active: boolean) => {
    const className = `btn ${variant}`
    const tabIndex = active ? 0 : -1
    if (cta.external) {
      return (
        <a
          className={className}
          href={cta.href}
          target="_blank"
          rel="noopener noreferrer"
          tabIndex={tabIndex}
        >
          <span className="ms" aria-hidden="true">
            {cta.icon}
          </span>
          {cta.label}
        </a>
      )
    }
    if (cta.href.startsWith('#') || cta.href.startsWith('tel:')) {
      return (
        <a className={className} href={cta.href} tabIndex={tabIndex}>
          <span className="ms" aria-hidden="true">
            {cta.icon}
          </span>
          {cta.label}
        </a>
      )
    }
    return (
      <Link className={className} href={cta.href} tabIndex={tabIndex}>
        <span className="ms" aria-hidden="true">
          {cta.icon}
        </span>
        {cta.label}
      </Link>
    )
  }

  return (
    <section
      ref={heroRef}
      className="hero"
      id="hero"
      aria-roledescription="carousel"
      aria-label="Featured banners"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => {
        setPaused(false)
        setIndex((prev) => (prev + 1) % slides.length)
      }}
      onFocus={() => setPaused(true)}
      onBlur={(e) => {
        if (!heroRef.current?.contains(e.relatedTarget as Node | null)) {
          setPaused(false)
        }
      }}
      onTouchStart={(e) => {
        touchStartX.current = e.touches[0]?.clientX ?? null
      }}
      onTouchEnd={(e) => {
        if (touchStartX.current === null) return
        const dx = (e.changedTouches[0]?.clientX ?? 0) - touchStartX.current
        if (Math.abs(dx) > 50) {
          goTo(activeIndex + (dx < 0 ? 1 : -1))
        }
        touchStartX.current = null
      }}
    >
      <div className="hero-slides">
        {slides.map((slide, n) => {
          const active = n === activeIndex
          const HeadingTag = slide.isPrimaryHeading ? 'h1' : 'p'
          return (
            <article
              key={slide.key}
              className={`slide${active ? ' is-active' : ''}`}
              aria-roledescription="slide"
              aria-label={`${n + 1} of ${slides.length}`}
              aria-hidden={!active}
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                className="slide-img"
                src={slide.image}
                width={1280}
                height={720}
                alt={slide.alt}
                fetchPriority={n === 0 ? 'high' : undefined}
              />
              <div className="container slide-copy">
                {slide.chip ? <span className="chip chip--pine">{slide.chip}</span> : null}
                <HeadingTag className={slide.isPrimaryHeading ? undefined : 'h1'}>
                  {slide.titleBefore}
                  {slide.titleAccent ? <span className="accent">{slide.titleAccent}</span> : null}
                  {slide.titleAfter}
                </HeadingTag>
                {slide.lead ? <p className="lead">{slide.lead}</p> : null}
                <div className="btn-row">
                  {renderAction(slide.primaryCta, 'btn-orange', active)}
                  {slide.secondaryCta
                    ? renderAction(slide.secondaryCta, 'btn-white', active)
                    : null}
                </div>
                {slide.trust.length > 0 ? (
                  <ul className="trust">
                    {slide.trust.map((item) => (
                      <li key={item.label}>
                        <span className={`dot dot--${item.dot}`} />
                        {item.label}
                      </li>
                    ))}
                  </ul>
                ) : null}
              </div>
            </article>
          )
        })}
      </div>

      {slides.length > 1 ? (
        <div className="hero-controls">
          <button
            type="button"
            className="hero-arrow"
            data-hero="prev"
            aria-label="Previous slide"
            onClick={() => goTo(activeIndex - 1)}
          >
            <span className="ms" aria-hidden="true">
              chevron_left
            </span>
          </button>
          <div className="hero-dots">
            {slides.map((s, n) => (
              <button
                key={s.key}
                type="button"
                className={n === activeIndex ? 'is-active' : undefined}
                aria-label={`Show slide ${n + 1}`}
                aria-current={n === activeIndex ? 'true' : undefined}
                onClick={() => goTo(n)}
              />
            ))}
          </div>
          <button
            type="button"
            className="hero-arrow"
            data-hero="next"
            aria-label="Next slide"
            onClick={() => goTo(activeIndex + 1)}
          >
            <span className="ms" aria-hidden="true">
              chevron_right
            </span>
          </button>
        </div>
      ) : null}
    </section>
  )
}
