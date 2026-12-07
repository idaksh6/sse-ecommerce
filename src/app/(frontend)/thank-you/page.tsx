import type { Metadata } from 'next'
import Link from 'next/link'
import React from 'react'

import { getPublicSiteSettings } from '@/lib/catalogue'
import { buildTelLink, buildWhatsAppLink } from '@/lib/contact-links'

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

  return (
    <div>
      <h1>Thank You for Your Enquiry</h1>
      <p>
        We have received your request. Our team at <strong>{settings.companyName}</strong> will
        call you back shortly with rates and availability.
      </p>

      {referenceCode ? (
        <p>
          <strong>Enquiry Reference:</strong> <code>{referenceCode}</code>
        </p>
      ) : null}

      {settings.yards.length > 0 ? (
        <section>
          <h2>Need Urgent Assistance? Call Our Yards</h2>
          <ul>
            {settings.yards.map((yard, idx) => {
              const telHref = buildTelLink(yard.phone)
              const waHref = buildWhatsAppLink({
                phone: yard.whatsapp || yard.phone,
                customText: referenceCode
                  ? `Hi SSE Hardware, following up on my enquiry ${referenceCode}.`
                  : undefined,
              })
              return (
                <li key={yard.id ?? idx}>
                  <strong>{yard.name}</strong>: {yard.address}
                  {yard.timings ? ` (${yard.timings})` : ''}
                  {telHref ? (
                    <>
                      {' — '}
                      <a href={telHref}>{yard.phone}</a>
                    </>
                  ) : (
                    ` — ${yard.phone}`
                  )}
                  {waHref ? (
                    <>
                      {' · '}
                      <a href={waHref} rel="noopener noreferrer" target="_blank">
                        WhatsApp
                      </a>
                    </>
                  ) : null}
                </li>
              )
            })}
          </ul>
        </section>
      ) : null}

      <p>
        <Link href="/categories">Browse more products</Link> · <Link href="/">Home</Link>
      </p>
    </div>
  )
}
