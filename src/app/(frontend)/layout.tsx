import Link from 'next/link'
import React from 'react'

import { CartLink } from '@/components/cart/CartLink'
import { CartProvider } from '@/components/cart/CartProvider'
import { getPublicSiteSettings } from '@/lib/catalogue'
import './styles.css'

export const dynamic = 'force-dynamic'

export const metadata = {
  title: 'SSE Hardware — Test Catalogue',
  description: 'Plain unstyled test pages for the SSE Hardware catalogue.',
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
