import type { Metadata } from 'next'
import Link from 'next/link'
import React from 'react'

import { getPublicSiteSettings } from '@/lib/catalogue'
import { buildTelLink, buildWhatsAppLink, DEFAULT_YARD } from '@/lib/contact-links'

export const dynamic = 'force-dynamic'

export const metadata: Metadata = {
  title: 'Enquiry Received | SSE Hardware',
  robots: {
    index: false,
    follow: false,
  },
}

type PageProps = {
  searchParams: Promise<{ ref?: string | string[] }>
}

function parseReference(raw: string | string[] | undefined): string | null {
  const val = Array.isArray(raw) ? raw[0] : raw
  if (!val) return null
  const clean = val.trim()
  return /^[A-Za-z0-9-]{3,40}$/.test(clean) ? clean : null
}

export default async function ThankYouPage({ searchParams }: PageProps) {
  const [{ ref }, settings] = await Promise.all([searchParams, getPublicSiteSettings()])
  const referenceCode = parseReference(ref)
  const yards = settings.yards.length > 0 ? settings.yards : [DEFAULT_YARD]

  return (
    <section className="section section--jade">
      <div className="container">
        <div className="thankyou-card">
          <span className="thankyou-icon" aria-hidden="true">
            <span className="ms">check_circle</span>
          </span>

          <div>
            <h1>Thank You for Your Enquiry</h1>
            <p className="inner-hero-sub">
              We have received your request. Our team at <strong>{settings.companyName}</strong>{' '}
              will call you back shortly with rates and availability.
            </p>
          </div>

          {referenceCode ? (
            <div className="ref-box">
              <strong>Enquiry Reference:</strong>
              <code>{referenceCode}</code>
            </div>
          ) : null}

          {yards.length > 0 ? (
            <div className="form-stack">
              <h2>Need Urgent Assistance? Call Our Yards</h2>
              <ul className="yard-mini-list">
                {yards.map((yard, idx) => {
                  const telHref = buildTelLink(yard.phone)
                  const waHref = buildWhatsAppLink({
                    phone: yard.whatsapp || yard.phone,
                    customText: referenceCode
                      ? `Hi SSE Hardware, following up on my enquiry ${referenceCode}.`
                      : undefined,
                  })
                  return (
                    <li className="yard-mini-item" key={yard.id ?? idx}>
                      <strong>{yard.name}</strong>
                      <span>
                        {yard.address}
                        {yard.timings ? ` (${yard.timings})` : ''}
                      </span>
                      <div className="yard-mini-actions">
                        {telHref ? (
                          <a className="btn btn-white btn-sm" href={telHref}>
                            <span className="ms" aria-hidden="true">
                              call
                            </span>
                            {yard.phone}
                          </a>
                        ) : (
                          <span>{yard.phone}</span>
                        )}
                        {waHref ? (
                          <a
                            className="btn btn-wa btn-sm"
                            href={waHref}
                            rel="noopener noreferrer"
                            target="_blank"
                          >
                            <span className="ms" aria-hidden="true">
                              chat
                            </span>
                            WhatsApp
                          </a>
                        ) : null}
                      </div>
                    </li>
                  )
                })}
              </ul>
            </div>
          ) : null}

          <div className="btn-row">
            <Link className="btn btn-orange btn-sm" href="/categories">
              Browse more products
            </Link>
            <Link className="btn btn-white btn-sm" href="/">
              Home
            </Link>
          </div>
        </div>
      </div>
    </section>
  )
}
