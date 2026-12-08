import type { Metadata } from 'next'
import Link from 'next/link'
import React from 'react'

import { CartLink } from '@/components/cart/CartLink'
import { CartProvider } from '@/components/cart/CartProvider'
import { getPublicSiteSettings } from '@/lib/catalogue'
import { buildAbsoluteUrl, getSiteUrl } from '@/lib/seo'
import './styles.css'

export const dynamic = 'force-dynamic'

export function generateMetadata(): Metadata {
  return {
    metadataBase: new URL(getSiteUrl()),
    title: 'SSE Hardware — Sri Siddalingeshwara Enterprises',
    description:
      'Borewell casing pipes, MS & GI collars, PVC pipes, and plumbing supplies — Sri Siddalingeshwara Enterprises.',
    openGraph: {
      title: 'SSE Hardware — Sri Siddalingeshwara Enterprises',
      description:
        'Borewell casing pipes, MS & GI collars, PVC pipes, and plumbing supplies.',
      url: getSiteUrl(),
      type: 'website',
      images: [{ url: buildAbsoluteUrl('/sse-logo.png'), alt: 'SSE Hardware' }],
    },
  }
}

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const settings = await getPublicSiteSettings()

  return (
    <html lang="en">
      <body>
        <CartProvider>
          {settings.topStripMessage ? (
            <div className="top-strip">{settings.topStripMessage}</div>
          ) : null}
          <header>
            <nav>
              <strong>
                <Link href="/">{settings.companyName}</Link>
              </strong>
              <Link href="/categories">Categories</Link>
              <Link href="/search">Search</Link>
              <CartLink />
              <Link href="/admin">Admin</Link>
            </nav>
          </header>
          <main>{children}</main>
        </CartProvider>
      </body>
    </html>
  )
}
