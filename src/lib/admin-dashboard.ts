import type { Payload } from 'payload'

import type { Enquiry } from '@/payload-types'

const IST_OFFSET_MS = 5.5 * 60 * 60 * 1000

/** Returns the UTC ISO timestamp for midnight 00:00:00 IST of the current IST date. */
export function getStartOfTodayISTIso(now: Date = new Date()): string {
  const istMs = now.getTime() + IST_OFFSET_MS
  const istDate = new Date(istMs)
  const midnightIstAsUtc = Date.UTC(
    istDate.getUTCFullYear(),
    istDate.getUTCMonth(),
    istDate.getUTCDate(),
    0,
    0,
    0,
    0,
  )
  return new Date(midnightIstAsUtc - IST_OFFSET_MS).toISOString()
}

export type EnquiryDashboardSummary = {
  newTodayCount: number
  stillNewCount: number
  recentEnquiries: Enquiry[]
}

export async function getEnquiryDashboardSummary(
  payload: Payload,
): Promise<EnquiryDashboardSummary> {
  const startOfTodayIso = getStartOfTodayISTIso()

  const [newToday, stillNew, recent] = await Promise.all([
    payload.count({
      collection: 'enquiries',
      where: { createdAt: { greater_than_equal: startOfTodayIso } },
      overrideAccess: true,
    }),
    payload.count({
      collection: 'enquiries',
      where: { status: { equals: 'new' } },
      overrideAccess: true,
    }),
    payload.find({
      collection: 'enquiries',
      sort: '-createdAt',
      limit: 5,
      depth: 0,
      overrideAccess: true,
    }),
  ])

  return {
    newTodayCount: newToday.totalDocs,
    stillNewCount: stillNew.totalDocs,
    recentEnquiries: recent.docs,
  }
}
