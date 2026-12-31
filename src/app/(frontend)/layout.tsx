import type { Metadata, Viewport } from 'next'
import { Bricolage_Grotesque, IBM_Plex_Mono, Plus_Jakarta_Sans } from 'next/font/google'
import React from 'react'

import { CartProvider } from '@/components/cart/CartProvider'
import { SiteShell } from '@/components/layout/SiteShell'
import { HorizontalScrollHint } from '@/components/ui/HorizontalScrollHint'
import { ScrollReveal } from '@/components/ui/ScrollReveal'
import { ToastProvider } from '@/components/ui/ToastProvider'
import { getPublicSiteSettings, listCategories, queryProducts } from '@/lib/catalogue'
import { buildAbsoluteUrl, getSiteUrl } from '@/lib/seo'
import './styles.css'

export const revalidate = 60

const bricolage = Bricolage_Grotesque({
  subsets: ['latin'],
  weight: ['600', '700', '800'],
  variable: '--font-bricolage',
  display: 'swap',
})

const jakarta = Plus_Jakarta_Sans({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'],
  variable: '--font-jakarta',
  display: 'swap',
})

const plexMono = IBM_Plex_Mono({
  subsets: ['latin'],
  weight: ['400', '500', '600'],
  variable: '--font-plex-mono',
  display: 'swap',
})

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  viewportFit: 'cover',
}

export function generateMetadata(): Metadata {
  return {
    metadataBase: new URL(getSiteUrl()),
    title: 'SSE Hardware — Sri Siddalingeshwara Enterprises',
    description:
      'Borewell MS & GI casing pipes, collars, PVC pipes and fittings under one roof — K.R. Nagar & Mysore.',
    openGraph: {
      title: 'SSE Hardware — Sri Siddalingeshwara Enterprises',
      description:
        'Borewell MS & GI casing pipes, collars, PVC pipes and fittings under one roof.',
      url: getSiteUrl(),
      type: 'website',
      images: [{ url: buildAbsoluteUrl('/sse-logo.png'), alt: 'SSE Hardware' }],
    },
  }
}

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const [settings, categories, productsPage] = await Promise.all([
    getPublicSiteSettings(),
    listCategories(),
    queryProducts({ limit: 50, sort: 'name' }),
  ])

  const productsByCat = new Map<number, { id: number; name: string; slug: string }[]>()
  for (const prod of productsPage.docs) {
    const catId =
      typeof prod.category === 'object' && prod.category !== null
        ? prod.category.id
        : typeof prod.category === 'number'
          ? prod.category
          : null
    if (catId == null) continue
    const list = productsByCat.get(catId) ?? []
    if (list.length < 6) {
      list.push({ id: prod.id, name: prod.name, slug: prod.slug })
      productsByCat.set(catId, list)
    }
  }

  const navCategories = categories.map((c) => ({
    id: c.id,
    name: c.name,
    slug: c.slug,
    parentId:
      typeof c.parent === 'object' && c.parent !== null
        ? c.parent.id
        : typeof c.parent === 'number'
          ? c.parent
          : null,
    products: productsByCat.get(c.id) ?? [],
  }))

  return (
    <html
      lang="en"
      className={`${bricolage.variable} ${jakarta.variable} ${plexMono.variable}`}
    >
      <head>
        <link
          rel="stylesheet"
          href="https://fonts.googleapis.com/css2?family=Material+Symbols+Rounded:opsz,wght,FILL,GRAD@20..48,400,0..1,0&display=block"
        />
      </head>
      <body>
        <CartProvider>
          <ToastProvider>
            <ScrollReveal />
            <HorizontalScrollHint />
            <SiteShell settings={settings} categories={navCategories}>
              {children}
            </SiteShell>
          </ToastProvider>
        </CartProvider>
      </body>
    </html>
  )
}
