import Link from 'next/link'
import { getPayload, type Payload } from 'payload'
import React from 'react'

import config from '@/payload.config'
import { getEnquiryDashboardSummary } from '@/lib/admin-dashboard'
import { buildTelLink } from '@/lib/contact-links'

const STATUS_LABELS: Record<string, string> = {
  new: 'New',
  called: 'Called',
  quoted: 'Quoted',
  won: 'Won',
  lost: 'Lost',
}

type WidgetProps = {
  payload?: Payload
}

export async function EnquiryDashboardWidget({ payload: providedPayload }: WidgetProps) {
  const payload = providedPayload ?? (await getPayload({ config }))
  const { newTodayCount, stillNewCount, recentEnquiries } =
    await getEnquiryDashboardSummary(payload)

  return (
    <section className="sse-dashboard-widget">
      <div className="sse-dashboard-widget__header">
        <h2 className="sse-dashboard-widget__title">Enquiry Overview</h2>
        <div className="sse-dashboard-widget__links">
          <Link className="sse-dash-btn sse-dash-btn--primary" href="/admin/collections/products/create">
            + Add Product
          </Link>
          <Link className="sse-dash-btn sse-dash-btn--secondary" href="/admin/collections/products">
            Products
          </Link>
          <Link className="sse-dash-btn sse-dash-btn--secondary" href="/admin/collections/enquiries">
            All Enquiries
          </Link>
          <Link className="sse-dash-btn sse-dash-btn--secondary" href="/admin/globals/site-content">
            Site Content
          </Link>
          <Link className="sse-dash-btn sse-dash-btn--secondary" href="/admin/globals/site-settings">
            Site Settings
          </Link>
        </div>
      </div>

      <div className="sse-dashboard-stats">
        <Link className="sse-stat-card" href="/admin/collections/enquiries">
          <span className="sse-stat-card__label">New Enquiries Today</span>
          <span className="sse-stat-card__value">{newTodayCount}</span>
        </Link>
        <Link className="sse-stat-card sse-stat-card--alert" href="/admin/collections/enquiries">
          <span className="sse-stat-card__label">Still New (To Call)</span>
          <span className="sse-stat-card__value">{stillNewCount}</span>
        </Link>
      </div>

      <div className="sse-dashboard-recent">
        <h3 className="sse-dashboard-recent__title">Last 5 Enquiries</h3>
        {recentEnquiries.length === 0 ? (
          <p className="sse-dashboard-recent__empty">No enquiries received yet.</p>
        ) : (
          <div className="sse-enquiry-summary__table-wrap">
            <table className="sse-enquiry-summary__table">
              <thead>
                <tr>
                  <th>Ref</th>
                  <th>Customer</th>
                  <th>Mobile</th>
                  <th>Place</th>
                  <th>Items</th>
                  <th>Status</th>
                  <th>Open</th>
                </tr>
              </thead>
              <tbody>
                {recentEnquiries.map((enq) => {
                  const telHref = buildTelLink(enq.mobile)
                  const statusLabel = STATUS_LABELS[enq.status] ?? enq.status
                  return (
                    <tr key={enq.id}>
                      <td>{enq.referenceCode || `#${enq.id}`}</td>
                      <td>{enq.name}</td>
                      <td>
                        {telHref ? <a href={telHref}>{enq.mobile}</a> : enq.mobile}
                      </td>
                      <td>{enq.place}</td>
                      <td>{enq.items?.length ?? 0}</td>
                      <td>
                        <span className={`sse-status-pill sse-status-pill--${enq.status}`}>
                          {statusLabel}
                        </span>
                      </td>
                      <td>
                        <Link href={`/admin/collections/enquiries/${enq.id}`}>View</Link>
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </section>
  )
}
