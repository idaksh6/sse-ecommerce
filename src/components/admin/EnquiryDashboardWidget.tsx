import Link from 'next/link'
import { getPayload, type Payload } from 'payload'
import React from 'react'

import config from '@/payload.config'
import {
  adminListUrl,
  ENQUIRY_STATUSES,
  getCatalogueSummary,
  getEnquiryDashboardSummary,
} from '@/lib/admin-dashboard'
import { buildTelLink, buildWhatsAppLink } from '@/lib/contact-links'

const TIME_ZONE = 'Asia/Kolkata'

const formatDateTime = (value: string) =>
  new Date(value).toLocaleString('en-IN', {
    day: 'numeric',
    month: 'short',
    hour: 'numeric',
    minute: '2-digit',
    timeZone: TIME_ZONE,
  })

type WidgetProps = {
  payload?: Payload
  user?: { name?: string | null; role?: string | null } | null
}

export async function EnquiryDashboardWidget({ payload: providedPayload, user }: WidgetProps) {
  const payload = providedPayload ?? (await getPayload({ config }))
  // Same rule as the Activity Logs collection: only the Admin role may read them
  const canSeeActivity = Boolean(user) && (!user?.role || user.role === 'admin')

  const [enquiries, catalogue, logs] = await Promise.all([
    getEnquiryDashboardSummary(payload),
    getCatalogueSummary(payload),
    canSeeActivity
      ? payload.find({ collection: 'activity-logs', sort: '-createdAt', limit: 5, depth: 0 })
      : null,
  ])

  const { newTodayCount, stillNewCount, statusCounts, recentEnquiries } = enquiries
  const firstName = user?.name?.trim().split(/\s+/)[0]
  const today = new Date().toLocaleDateString('en-IN', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    timeZone: TIME_ZONE,
  })

  const productChecks = [
    {
      label: 'Out of stock',
      count: catalogue.outOfStock,
      href: adminListUrl('products', 'inStock', 'equals', 'false'),
    },
    {
      label: 'Drafts, not on the site',
      count: catalogue.drafts,
      href: adminListUrl('products', '_status', 'equals', 'draft'),
    },
    {
      label: 'Showing “Call for rate”',
      count: catalogue.callForRate,
      href: adminListUrl('products', 'callForRate', 'equals', 'true'),
    },
  ]

  const catalogueLinks = [
    { label: 'Products', count: catalogue.products, href: adminListUrl('products') },
    { label: 'Categories', count: catalogue.categories, href: adminListUrl('categories') },
    { label: 'Brands', count: catalogue.brands, href: adminListUrl('brands') },
    { label: 'Customers', count: catalogue.customers, href: adminListUrl('customers') },
  ]

  return (
    <div className="sse-dash">
      <header className="sse-dash__head">
        <div>
          <h1 className="sse-dash__title">{firstName ? `Hello, ${firstName}` : 'Dashboard'}</h1>
          <p className="sse-dash__sub">
            {today}.{' '}
            {stillNewCount > 0
              ? `${stillNewCount} ${stillNewCount === 1 ? 'enquiry is' : 'enquiries are'} waiting for a call.`
              : 'No enquiries are waiting for a call.'}
          </p>
        </div>
        <div className="sse-dash__actions">
          <a className="sse-btn" href="/" rel="noopener" target="_blank">
            View website
          </a>
          <Link className="sse-btn sse-btn--primary" href="/admin/collections/products/create">
            Add product
          </Link>
        </div>
      </header>

      <section aria-labelledby="sse-pipeline" className="sse-panel">
        <div className="sse-panel__head">
          <h2 id="sse-pipeline">Enquiry progress</h2>
          <span className="sse-panel__meta">{newTodayCount} received today</span>
        </div>
        <ul className="sse-pipeline">
          {ENQUIRY_STATUSES.map(({ value, label, hint }) => (
            <li key={value}>
              <Link
                className={`sse-stage sse-stage--${value}`}
                href={adminListUrl('enquiries', 'status', 'equals', value)}
              >
                <span className="sse-stage__label">{label}</span>
                <span className="sse-stage__count">{statusCounts[value]}</span>
                <span className="sse-stage__hint">{hint}</span>
              </Link>
            </li>
          ))}
        </ul>
      </section>

      <div className="sse-dash__cols">
        <div className="sse-dash__col">
          <section aria-labelledby="sse-recent" className="sse-panel">
            <div className="sse-panel__head">
              <h2 id="sse-recent">Latest enquiries</h2>
              <Link className="sse-link" href={adminListUrl('enquiries')}>
                All enquiries
              </Link>
            </div>
            {recentEnquiries.length === 0 ? (
              <p className="sse-empty">
                No enquiries yet. They appear here as soon as a customer sends one from the website.
              </p>
            ) : (
              <ul className="sse-rows">
                {recentEnquiries.map((enquiry) => {
                  const tel = buildTelLink(enquiry.mobile)
                  const whatsapp = buildWhatsAppLink({
                    phone: enquiry.mobile,
                    customText: `Hello ${enquiry.name}, this is SSE Hardware regarding your enquiry ${enquiry.referenceCode ?? ''}.`,
                  })
                  const itemCount = enquiry.items?.length ?? 0
                  return (
                    <li className="sse-row" key={enquiry.id}>
                      <div className="sse-row__main">
                        <Link
                          className="sse-row__title"
                          href={`/admin/collections/enquiries/${enquiry.id}`}
                        >
                          {enquiry.name}
                        </Link>
                        <span className="sse-row__sub">
                          {enquiry.place}, {itemCount} {itemCount === 1 ? 'item' : 'items'},{' '}
                          {formatDateTime(enquiry.createdAt)}
                        </span>
                      </div>
                      <span className={`sse-status-pill sse-status-pill--${enquiry.status}`}>
                        {ENQUIRY_STATUSES.find((s) => s.value === enquiry.status)?.label ??
                          enquiry.status}
                      </span>
                      <div className="sse-row__actions">
                        {tel ? (
                          <a
                            aria-label={`Call ${enquiry.name}`}
                            className="sse-btn sse-btn--small"
                            href={tel}
                          >
                            Call
                          </a>
                        ) : null}
                        {whatsapp ? (
                          <a
                            aria-label={`WhatsApp ${enquiry.name}`}
                            className="sse-btn sse-btn--small"
                            href={whatsapp}
                            rel="noopener noreferrer"
                            target="_blank"
                          >
                            WhatsApp
                          </a>
                        ) : null}
                      </div>
                    </li>
                  )
                })}
              </ul>
            )}
          </section>

          {logs ? (
            <section aria-labelledby="sse-activity" className="sse-panel">
              <div className="sse-panel__head">
                <h2 id="sse-activity">Recent changes</h2>
                <Link className="sse-link" href={adminListUrl('activity-logs')}>
                  Full activity log
                </Link>
              </div>
              {logs.docs.length === 0 ? (
                <p className="sse-empty">
                  No changes recorded yet. Edits to products, enquiries and settings show up here.
                </p>
              ) : (
                <ul className="sse-rows">
                  {logs.docs.map((log) => (
                    <li className="sse-row" key={log.id}>
                      <div className="sse-row__main">
                        <span className="sse-row__title">{log.summary}</span>
                        <span className="sse-row__sub">
                          {log.actor}, {formatDateTime(log.createdAt)}
                        </span>
                      </div>
                    </li>
                  ))}
                </ul>
              )}
            </section>
          ) : null}
        </div>

        <section aria-labelledby="sse-catalogue" className="sse-panel">
          <div className="sse-panel__head">
            <h2 id="sse-catalogue">Catalogue</h2>
          </div>
          <ul className="sse-totals">
            {catalogueLinks.map(({ label, count, href }) => (
              <li key={label}>
                <Link href={href}>
                  <strong>{count}</strong>
                  <span>{label}</span>
                </Link>
              </li>
            ))}
          </ul>
          <h3 className="sse-panel__subhead">Products to check</h3>
          <ul className="sse-checks">
            {productChecks.map(({ label, count, href }) => (
              <li key={label}>
                <Link href={href}>
                  <span>{label}</span>
                  <strong className={count === 0 ? 'is-zero' : undefined}>{count}</strong>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      </div>
    </div>
  )
}
