import type { Payload } from 'payload'

import type { Enquiry } from '@/payload-types'

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;')
}

function getBaseUrl(): string {
  const configured = process.env.NEXT_PUBLIC_SITE_URL?.trim()
  if (configured) return configured.replace(/\/+$/, '')
  const vercelUrl = process.env.VERCEL_URL?.trim()
  if (vercelUrl) return `https://${vercelUrl.replace(/^https?:\/\//, '').replace(/\/+$/, '')}`
  return 'http://localhost:3000'
}

export function buildEnquiryEmailContent(enquiry: Enquiry): {
  subject: string
  html: string
  text: string
  adminUrl: string
} {
  const ref = enquiry.referenceCode || `SSE-${enquiry.id}`
  const adminUrl = `${getBaseUrl()}/admin/collections/enquiries/${enquiry.id}`
  const subject = `New Enquiry ${ref} — ${enquiry.name} (${enquiry.mobile})`

  const itemRowsHtml = (enquiry.items ?? [])
    .map((item) => {
      const rateLabel =
        item.rate != null ? `₹${item.rate}${item.unit ? ` ${escapeHtml(item.unit)}` : ''}` : 'Call for rate'
      return `
        <tr>
          <td style="padding:8px;border:1px solid #d1d5db;">${escapeHtml(item.productName)}</td>
          <td style="padding:8px;border:1px solid #d1d5db;">${escapeHtml(item.size)}</td>
          <td style="padding:8px;border:1px solid #d1d5db;">${item.qty}</td>
          <td style="padding:8px;border:1px solid #d1d5db;">${rateLabel}</td>
        </tr>`
    })
    .join('')

  const itemLinesText = (enquiry.items ?? [])
    .map((item) => {
      const rateLabel = item.rate != null ? `₹${item.rate} ${item.unit || ''}`.trim() : 'Call for rate'
      return `- ${item.productName} | ${item.size} | Qty: ${item.qty} | ${rateLabel}`
    })
    .join('\n')

  const html = `
    <div style="font-family:system-ui,-apple-system,sans-serif;color:#111827;line-height:1.5;max-width:640px;">
      <h2 style="margin:0 0 12px;color:#6b2e8e;">New Customer Enquiry (${escapeHtml(ref)})</h2>
      <p style="margin:4px 0;"><strong>Name:</strong> ${escapeHtml(enquiry.name)}</p>
      <p style="margin:4px 0;"><strong>Mobile:</strong> <a href="tel:${escapeHtml(enquiry.mobile)}">${escapeHtml(enquiry.mobile)}</a></p>
      <p style="margin:4px 0;"><strong>Place:</strong> ${escapeHtml(enquiry.place)}</p>
      <p style="margin:4px 0;"><strong>Source:</strong> ${escapeHtml(enquiry.source)}</p>
      ${enquiry.note ? `<p style="margin:4px 0;"><strong>Note:</strong> ${escapeHtml(enquiry.note)}</p>` : ''}

      <table style="border-collapse:collapse;width:100%;margin:16px 0;">
        <thead>
          <tr style="background:#f5effa;">
            <th style="padding:8px;border:1px solid #d1d5db;text-align:left;">Product</th>
            <th style="padding:8px;border:1px solid #d1d5db;text-align:left;">Size</th>
            <th style="padding:8px;border:1px solid #d1d5db;text-align:left;">Qty</th>
            <th style="padding:8px;border:1px solid #d1d5db;text-align:left;">Rate</th>
          </tr>
        </thead>
        <tbody>${itemRowsHtml}</tbody>
      </table>

      <p style="margin:16px 0;">
        <a href="${escapeHtml(adminUrl)}" style="display:inline-block;padding:10px 16px;background:#fd4d01;color:#ffffff;text-decoration:none;border-radius:4px;font-weight:600;">
          Open Enquiry in Admin
        </a>
      </p>
    </div>
  `.trim()

  const text = [
    `New Customer Enquiry (${ref})`,
    `Name: ${enquiry.name}`,
    `Mobile: ${enquiry.mobile}`,
    `Place: ${enquiry.place}`,
    `Source: ${enquiry.source}`,
    enquiry.note ? `Note: ${enquiry.note}` : null,
    '',
    'Items:',
    itemLinesText,
    '',
    `Open in Admin: ${adminUrl}`,
  ]
    .filter((line): line is string => line !== null)
    .join('\n')

  return { subject, html, text, adminUrl }
}

/** Sends an enquiry notification email to Site Settings enquiryEmail (uses Payload email adapter / console in dev). */
export async function sendEnquiryNotification(
  payload: Payload,
  enquiry: Enquiry,
): Promise<{ sent: boolean; to?: string }> {
  const settings = await payload.findGlobal({
    slug: 'site-settings',
    overrideAccess: true,
  })

  const to = settings.enquiryEmail?.trim()
  if (!to) {
    console.warn('[enquiry-email] Skipped: enquiryEmail is not set in Site Settings.')
    return { sent: false }
  }

  const { subject, html, text } = buildEnquiryEmailContent(enquiry)
  await payload.sendEmail({
    to,
    subject,
    html,
    text,
  })

  return { sent: true, to }
}
