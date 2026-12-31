'use client'

import Link from 'next/link'
import { usePathname, useRouter } from 'next/navigation'
import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react'

import { useCart } from '@/components/cart/CartProvider'
import { PriceVisibilityProvider } from '@/components/ui/PriceVisibilityContext'
import type { PublicSiteSettings } from '@/lib/catalogue'
import { buildTelLink, buildWhatsAppLink } from '@/lib/contact-links'

export type NavCategoryProduct = {
  id: number
  name: string
  slug: string
}

export type NavCategory = {
  id: number
  name: string
  slug: string
  parentId: number | null
  products?: NavCategoryProduct[]
}

type CategoryTreeNode = NavCategory & {
  children: NavCategory[]
}

type SiteShellProps = {
  settings: PublicSiteSettings
  categories: NavCategory[]
  children: React.ReactNode
}

const DEFAULT_PHONE = '+91 9449775846'
const DEFAULT_WHATSAPP = '9449775846'
const DEFAULT_TOP_STRIP =
  'SSE Hardware – Built on quality, reliability, and trust. Borewell pipes, collars & PVC under one roof.'

const SEARCH_HINTS = ['MS Casing', 'GI Collar', 'PVC Pipe', 'Slotted']

export function SiteShell({ settings, categories, children }: SiteShellProps) {
  const pathname = usePathname()
  const router = useRouter()
  const { items, hydrated } = useCart()

  const [menuOpen, setMenuOpen] = useState(false)
  const [openGroup, setOpenGroup] = useState<number | null>(null)
  const [catalogOpen, setCatalogOpen] = useState(false)
  // Close the catalogue menu whenever the visitor moves to another page
  const [lastPathname, setLastPathname] = useState(pathname)
  if (pathname !== lastPathname) {
    setLastPathname(pathname)
    setCatalogOpen(false)
  }
  const [searchOpen, setSearchOpen] = useState(false)
  const [searchQuery, setSearchQuery] = useState('')
  const [searchMsg, setSearchMsg] = useState('')
  const [isScrolling, setIsScrolling] = useState(false)

  const menuOpenBtnRef = useRef<HTMLButtonElement | null>(null)
  const menuCloseBtnRef = useRef<HTMLButtonElement | null>(null)
  const searchInputRef = useRef<HTMLInputElement | null>(null)
  const drawerRef = useRef<HTMLElement | null>(null)
  const searchSheetRef = useRef<HTMLDivElement | null>(null)

  const primaryYard = settings.yards[0]
  const primaryPhone = primaryYard?.phone || DEFAULT_PHONE
  const primaryTel = buildTelLink(primaryPhone) || 'tel:+919449775846'
  const primaryWa =
    buildWhatsAppLink({
      phone: primaryYard?.whatsapp || primaryYard?.phone || DEFAULT_WHATSAPP,
      customText: 'Hello SSE Hardware, I would like to enquire',
    }) || 'https://wa.me/919449775846?text=Hello%20SSE%20Hardware%2C%20I%20would%20like%20to%20enquire'

  const categoryTree = useMemo<CategoryTreeNode[]>(() => {
    const childrenByParent = new Map<number, NavCategory[]>()
    for (const cat of categories) {
      if (cat.parentId == null) continue
      const list = childrenByParent.get(cat.parentId) ?? []
      list.push(cat)
      childrenByParent.set(cat.parentId, list)
    }
    return categories
      .filter((c) => c.parentId == null)
      .map((top) => ({
        ...top,
        children: childrenByParent.get(top.id) ?? [],
      }))
  }, [categories])

  const categoryByKeyword = useMemo(() => {
    const findSlug = (kw: string, fallback: string) =>
      categories.find((c) => c.slug.includes(kw) || c.name.toLowerCase().includes(kw))?.slug ||
      fallback
    return {
      msCasing: findSlug('ms-casing', 'ms-casing-pipes'),
      collars: findSlug('collar', 'ms-gi-collars'),
      pvc: findSlug('pvc', 'pvc-pipes'),
      essentials: findSlug('essential', 'hardware-essentials'),
    }
  }, [categories])

  const closeMenu = useCallback(() => {
    setMenuOpen(false)
    setTimeout(() => menuOpenBtnRef.current?.focus(), 0)
  }, [])

  const closeSearch = useCallback(() => {
    setSearchOpen(false)
    setSearchMsg('')
  }, [])

  useEffect(() => {
    if (menuOpen) {
      document.body.classList.add('no-scroll')
      const t = setTimeout(() => menuCloseBtnRef.current?.focus(), 40)
      return () => clearTimeout(t)
    }
    if (searchOpen) {
      document.body.classList.add('no-scroll')
      const t = setTimeout(() => searchInputRef.current?.focus(), 30)
      return () => clearTimeout(t)
    }
    document.body.classList.remove('no-scroll')
  }, [menuOpen, searchOpen])

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setCatalogOpen(false)
        if (menuOpen) closeMenu()
        if (searchOpen) closeSearch()
      }
    }
    document.addEventListener('keydown', onKeyDown)
    return () => document.removeEventListener('keydown', onKeyDown)
  }, [menuOpen, searchOpen, closeMenu, closeSearch])

  useEffect(() => {
    let timer: ReturnType<typeof setTimeout> | null = null
    const onScroll = () => {
      setIsScrolling(true)
      if (timer) clearTimeout(timer)
      timer = setTimeout(() => setIsScrolling(false), 700)
    }
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => {
      window.removeEventListener('scroll', onScroll)
      if (timer) clearTimeout(timer)
    }
  }, [])

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    const trimmed = searchQuery.trim()
    if (trimmed.length < 2) {
      setSearchMsg('Please type at least 2 letters to search.')
      return
    }
    closeSearch()
    router.push(`/search?q=${encodeURIComponent(trimmed)}`)
  }

  const handleHintClick = (term: string) => {
    setSearchQuery(term)
    closeSearch()
    router.push(`/search?q=${encodeURIComponent(term)}`)
  }

  const cartCount = hydrated ? items.length : 0
  const cartAriaLabel = hydrated ? `Cart (${items.length})` : 'Cart'

  const topStripText = settings.topStripMessage?.trim() || DEFAULT_TOP_STRIP

  const phoneNumbers = useMemo(() => {
    const yardPhones = settings.yards
      .map((y) => y.phone)
      .filter((p): p is string => Boolean(p && p.trim()))
    if (yardPhones.length > 0) return yardPhones
    return ['+91 9449775846', '+91 9448053380', '+91 9535657267']
  }, [settings.yards])

  const yardTimings =
    settings.yards.find((y) => y.timings)?.timings || 'Mon–Sat · 9:00 AM – 7:00 PM'

  return (
    <>
      <a className="skip-link" href="#main">
        Skip to content
      </a>

      {/* Mobile / Tablet Slide-in Drawer (Johnson-style category accordions) */}
      <div id="menu-overlay" className="overlay" hidden={!menuOpen} onClick={closeMenu} />
      <aside
        ref={drawerRef}
        id="menu-drawer"
        className={`drawer${menuOpen ? ' open' : ''}`}
        aria-label="Main menu"
        aria-hidden={!menuOpen}
        inert={!menuOpen}
      >
        <div className="drawer-head">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/images/logo.png"
            width={1535}
            height={995}
            alt={settings.companyName}
            className="drawer-logo"
          />
          <button
            ref={menuCloseBtnRef}
            type="button"
            id="menu-close"
            className="icon-btn icon-btn--plain"
            aria-label="Close menu"
            onClick={closeMenu}
          >
            <span className="ms" aria-hidden="true">
              close
            </span>
          </button>
        </div>

        <nav className="drawer-nav" aria-label="Mobile menu">
          <Link
            className={`drawer-link${pathname === '/' ? ' is-active' : ''}`}
            href="/"
            aria-current={pathname === '/' ? 'page' : undefined}
            onClick={() => setMenuOpen(false)}
          >
            Home
          </Link>
          <Link
            className={`drawer-link${pathname === '/categories' ? ' is-active' : ''}`}
            href="/categories"
            onClick={() => setMenuOpen(false)}
          >
            Catalog
          </Link>

          {categoryTree.map((cat) => {
            const isActiveCat = pathname === `/category/${cat.slug}`
            if (cat.children.length === 0) {
              return (
                <Link
                  key={cat.id}
                  className={`drawer-link${isActiveCat ? ' is-active' : ''}`}
                  href={`/category/${cat.slug}`}
                  onClick={() => setMenuOpen(false)}
                >
                  {cat.name}
                </Link>
              )
            }
            const expanded = openGroup === cat.id
            return (
              <div key={cat.id} className="drawer-group">
                <button
                  type="button"
                  className="drawer-toggle"
                  aria-expanded={expanded}
                  aria-controls={`sub-cat-${cat.id}`}
                  onClick={() => setOpenGroup(expanded ? null : cat.id)}
                >
                  <span>{cat.name}</span>
                  <span className="ms" aria-hidden="true">
                    expand_more
                  </span>
                </button>
                <div className="drawer-sub" id={`sub-cat-${cat.id}`} hidden={!expanded}>
                  <Link href={`/category/${cat.slug}`} onClick={() => setMenuOpen(false)}>
                    All {cat.name}
                  </Link>
                  {cat.children.map((sub) => (
                    <Link
                      key={sub.id}
                      href={`/category/${sub.slug}`}
                      onClick={() => setMenuOpen(false)}
                    >
                      {sub.name}
                    </Link>
                  ))}
                </div>
              </div>
            )
          })}

          <Link className="drawer-link" href="/#why" onClick={() => setMenuOpen(false)}>
            Why SSE
          </Link>
          <Link className="drawer-link" href="/#contact" onClick={() => setMenuOpen(false)}>
            Contact
          </Link>
          <Link className="drawer-link" href="/admin" onClick={() => setMenuOpen(false)}>
            Staff Admin
          </Link>

          <a
            className="btn btn-wa drawer-wa"
            href={primaryWa}
            target="_blank"
            rel="noopener noreferrer"
          >
            <span className="ms" aria-hidden="true">
              chat
            </span>{' '}
            WhatsApp Enquiry
          </a>
        </nav>
      </aside>

      {/* Search Sheet */}
      {searchOpen ? (
        <>
          <div id="search-overlay" className="overlay" onClick={closeSearch} />
          <div
            ref={searchSheetRef}
            id="search-sheet"
            className="search-sheet"
            role="dialog"
            aria-modal="true"
            aria-label="Search products"
          >
            <form
              className="search-bar"
              id="search-form"
              role="search"
              onSubmit={handleSearchSubmit}
            >
              <span className="ms" aria-hidden="true">
                search
              </span>
              <label htmlFor="search-input" className="sr-only">
                Search products
              </label>
              <input
                ref={searchInputRef}
                id="search-input"
                type="search"
                value={searchQuery}
                onChange={(e) => {
                  setSearchQuery(e.target.value)
                  if (searchMsg) setSearchMsg('')
                }}
                placeholder="Search pipes, collars, PVC…"
                autoComplete="off"
                maxLength={60}
              />
              <button
                type="button"
                id="search-close"
                className="icon-btn icon-btn--plain"
                aria-label="Close search"
                onClick={closeSearch}
              >
                <span className="ms" aria-hidden="true">
                  close
                </span>
              </button>
            </form>
            <p className="search-msg" id="search-msg" role="status">
              {searchMsg}
            </p>
            <div className="search-hints">
              {SEARCH_HINTS.map((term) => (
                <button key={term} type="button" onClick={() => handleHintClick(term)}>
                  {term}
                </button>
              ))}
            </div>
          </div>
        </>
      ) : null}

      {/* Top Strip */}
      <div className="topbar" id="top">
        <p>{topStripText}</p>
      </div>

      {/* Sticky 2-Tier Header (Brand Bar + Johnson-Pipes-style Category Menu Bar) */}
      <header className="site-header">
        <div className="container header-bar">
          <Link className="brand" href="/" aria-label="SSE Hardware home">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/images/logo.png"
              width={1535}
              height={995}
              alt={settings.companyName}
            />
          </Link>

          <button
            type="button"
            className="header-search-pill"
            onClick={() => setSearchOpen(true)}
            aria-label="Search pipes, collars, PVC"
          >
            <span className="ms" aria-hidden="true">
              search
            </span>
            <span>Search pipes, collars, PVC…</span>
          </button>

          <div className="header-actions">
            <button
              type="button"
              id="search-open"
              className="icon-btn icon-btn--mint header-search-icon"
              aria-label="Search"
              onClick={() => setSearchOpen(true)}
            >
              <span className="ms" aria-hidden="true">
                search
              </span>
            </button>
            <Link
              href="/cart"
              className="icon-btn icon-btn--gold"
              aria-label={cartAriaLabel}
              id="cart-link"
            >
              <span className="ms" aria-hidden="true">
                shopping_cart
              </span>
              <span className="badge" data-cart-count aria-hidden="true">
                {cartCount}
              </span>
            </Link>
            <Link
              href="/account"
              className="icon-btn icon-btn--lime account-btn"
              aria-label="Customer Account"
              id="account-link"
            >
              <span className="ms" aria-hidden="true">
                person
              </span>
            </Link>
            <button
              ref={menuOpenBtnRef}
              type="button"
              id="menu-open"
              className="icon-btn icon-btn--plain menu-btn"
              aria-label="Open menu"
              aria-controls="menu-drawer"
              aria-expanded={menuOpen}
              onClick={() => setMenuOpen(true)}
            >
              <span className="ms" aria-hidden="true">
                menu
              </span>
            </button>
          </div>
        </div>

        {/* Desktop Mega-Menu Navigation Bar (mirrors johnsonpipes.in/shop) */}
        <nav className="cat-nav-bar" aria-label="Main">
          <div className="container cat-nav-inner">
            <Link
              href="/"
              className={`cat-nav-link${pathname === '/' ? ' is-active' : ''}`}
              aria-current={pathname === '/' ? 'page' : undefined}
            >
              Home
            </Link>

            <div
              className={`mega-nav-item${catalogOpen ? ' is-open' : ''}`}
              onMouseEnter={() => setCatalogOpen(true)}
              onMouseLeave={() => setCatalogOpen(false)}
            >
              <Link
                href="/categories"
                className={`cat-nav-link cat-nav-pill${
                  pathname === '/categories' || pathname.startsWith('/category/') || catalogOpen
                    ? ' is-active'
                    : ''
                }`}
                aria-expanded={catalogOpen}
                onFocus={() => setCatalogOpen(true)}
                onClick={() => setCatalogOpen(false)}
              >
                Catalog
              </Link>

              <div className="mega-menu" role="region" aria-label="Product Catalog">
                <div className="mega-menu-grid">
                  {categoryTree.map((cat) => {
                    const subItems =
                      cat.children.length > 0
                        ? cat.children.map((sub) => ({
                            id: `cat-${sub.id}`,
                            name: sub.name,
                            href: `/category/${sub.slug}`,
                          }))
                        : (cat.products ?? []).slice(0, 4).map((prod) => ({
                            id: `prod-${prod.id}`,
                            name: prod.name,
                            href: `/product/${prod.slug}`,
                          }))

                    return (
                      <div key={cat.id} className="mega-col">
                        <Link
                          href={`/category/${cat.slug}`}
                          className="mega-col-title"
                          onClick={() => setCatalogOpen(false)}
                        >
                          {cat.name}
                        </Link>
                        {subItems.length > 0 ? (
                          <ul className="mega-col-list">
                            {subItems.map((item) => (
                              <li key={item.id}>
                                <Link href={item.href} onClick={() => setCatalogOpen(false)}>
                                  {item.name}
                                </Link>
                              </li>
                            ))}
                          </ul>
                        ) : null}
                      </div>
                    )
                  })}
                </div>
              </div>
            </div>

            <Link href="/#why" className="cat-nav-link">
              Why SSE
            </Link>
            <Link href="/#contact" className="cat-nav-link">
              Contact
            </Link>
          </div>
        </nav>
      </header>

      <main id="main">
        <PriceVisibilityProvider showPriceTag={settings.showPriceTag}>
          {children}
        </PriceVisibilityProvider>
      </main>

      <footer className="site-footer" id="contact">
        <div className="rainbow" aria-hidden="true" />
        <div className="container footer-grid">
          <div className="footer-about">
            <span className="footer-logo">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/images/logo.png"
                width={1535}
                height={995}
                alt={settings.companyName}
                loading="lazy"
              />
            </span>
            <p>
              {settings.companyName} – trusted borewell MS &amp; GI casing pipes, collars, PVC and
              essentials under one roof.
            </p>
            {settings.gstNumber ? (
              <p className="mono footer-gst">GSTIN: {settings.gstNumber}</p>
            ) : null}
            <a
              className="btn btn-wa btn-sm"
              href={primaryWa}
              target="_blank"
              rel="noopener noreferrer"
            >
              <span className="ms" aria-hidden="true">
                chat
              </span>
              WhatsApp Enquiry
            </a>
          </div>

          <nav className="footer-col" aria-labelledby="f-shop">
            <h2 id="f-shop">Shop</h2>
            <ul>
              <li>
                <Link href="/categories">All Categories</Link>
              </li>
              <li>
                <Link href={`/category/${categoryByKeyword.msCasing}`}>
                  MS &amp; GI Casing Pipes
                </Link>
              </li>
              <li>
                <Link href={`/category/${categoryByKeyword.collars}`}>MS &amp; GI Collars</Link>
              </li>
              <li>
                <Link href={`/category/${categoryByKeyword.pvc}`}>PVC &amp; Plumbing</Link>
              </li>
              <li>
                <Link href={`/category/${categoryByKeyword.essentials}`}>Borewell Essentials</Link>
              </li>
            </ul>
          </nav>

          <div className="footer-col">
            <h2>Our Yards</h2>
            <address>
              {settings.yards.length > 0 ? (
                settings.yards.map((yard, idx) => (
                  <p key={`${yard.name}-${idx}`}>
                    <strong>{yard.name}</strong>
                    {yard.address}
                    {yard.mapLink ? (
                      <>
                        {' '}
                        <a
                          href={yard.mapLink}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="footer-map-link"
                        >
                          Map
                        </a>
                      </>
                    ) : null}
                  </p>
                ))
              ) : (
                <>
                  <p>
                    <strong>Head Office</strong>Behind H.P Petrol Pump, Hunsur Road, K.R. Nagar –
                    571602
                  </p>
                  <p>
                    <strong>Branch</strong>Akka Mahadevi Cross Road, Vishweshwaranagar, Mysore –
                    570008
                  </p>
                </>
              )}
            </address>
          </div>

          <div className="footer-col">
            <h2>Contact</h2>
            <ul className="contact-list">
              {phoneNumbers.map((phone, i) => {
                const href = buildTelLink(phone)
                if (!href) return null
                return (
                  <li key={`${phone}-${i}`}>
                    <span className="ms" aria-hidden="true">
                      call
                    </span>
                    <a className="mono" href={href}>
                      {phone}
                    </a>
                  </li>
                )
              })}
              <li>
                <span className="ms" aria-hidden="true">
                  mail
                </span>
                <a href="mailto:ss80enterprises@gmail.com">ss80enterprises@gmail.com</a>
              </li>
            </ul>
            <p className="hours">Yard hours: {yardTimings}</p>
          </div>
        </div>

        <div className="footer-bottom">
          <div className="container footer-bottom-inner">
            <nav className="footer-links" aria-label="Footer">
              <Link href="/">Home</Link>
              <Link href="/#why">Why SSE</Link>
              <Link href="/search">Search</Link>
              <Link href="/cart">Enquiry Cart</Link>
              <a href={primaryTel}>Call Yard</a>
            </nav>
            <p>
              © 2026 {settings.companyName} (SSE Hardware). All rights reserved. &middot; Designed by{' '}
              <a
                href="https://isarvait.com"
                target="_blank"
                rel="noopener noreferrer"
                style={{ textDecoration: 'underline' }}
              >
                Isarva Infotech
              </a>
            </p>
          </div>
        </div>
      </footer>

      <a
        className={`wa-float${isScrolling ? ' is-scrolling' : ''}`}
        href={primaryWa}
        target="_blank"
        rel="noopener noreferrer"
        aria-label="Chat on WhatsApp"
      >
        <span className="ms" aria-hidden="true">
          chat
        </span>
        <span className="wa-float-label">Chat on WhatsApp</span>
      </a>

      <nav className="bottom-nav" aria-label="Quick links">
        <Link
          href="/"
          className={pathname === '/' ? 'is-active' : undefined}
          aria-current={pathname === '/' ? 'page' : undefined}
        >
          <span className="ms" aria-hidden="true">
            home
          </span>
          Home
        </Link>
        <Link
          href="/categories"
          className={pathname.startsWith('/categor') ? 'is-active' : undefined}
        >
          <span className="ms" aria-hidden="true">
            grid_view
          </span>
          Categories
        </Link>
        <button type="button" id="nav-search" onClick={() => setSearchOpen(true)}>
          <span className="ms" aria-hidden="true">
            search
          </span>
          Search
        </button>
        <Link
          href="/cart"
          aria-label="View Enquiry Cart"
          className={pathname === '/cart' ? 'is-active' : undefined}
        >
          <span className="nav-ic">
            <span className="ms" aria-hidden="true">
              shopping_cart
            </span>
            <span className="badge" data-cart-count aria-hidden="true">
              {cartCount}
            </span>
          </span>
          Cart
        </Link>
        <a href={primaryTel}>
          <span className="ms" aria-hidden="true">
            call
          </span>
          Call
        </a>
      </nav>
    </>
  )
}
