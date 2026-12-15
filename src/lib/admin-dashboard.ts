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

export const ENQUIRY_STATUSES = [
  { value: 'new', label: 'New', hint: 'To call' },
  { value: 'called', label: 'Called', hint: 'To quote' },
  { value: 'quoted', label: 'Quoted', hint: 'Awaiting reply' },
  { value: 'won', label: 'Won', hint: 'Closed' },
  { value: 'lost', label: 'Lost', hint: 'Closed' },
] as const

export type EnquiryStatus = (typeof ENQUIRY_STATUSES)[number]['value']

/** Admin list URL with one filter already applied. */
export function adminListUrl(
  collection: string,
  field?: string,
  operator = 'equals',
  value = '',
): string {
  const base = `/admin/collections/${collection}`
  if (!field) return base
  return `${base}?where[or][0][and][0][${field}][${operator}]=${encodeURIComponent(value)}`
}

export type EnquiryDashboardSummary = {
  newTodayCount: number
  stillNewCount: number
  statusCounts: Record<EnquiryStatus, number>
  recentEnquiries: Enquiry[]
}

export async function getEnquiryDashboardSummary(
  payload: Payload,
): Promise<EnquiryDashboardSummary> {
  const startOfTodayIso = getStartOfTodayISTIso()

  const [newToday, recent, ...byStatus] = await Promise.all([
    payload.count({
      collection: 'enquiries',
      where: { createdAt: { greater_than_equal: startOfTodayIso } },
      overrideAccess: true,
    }),
    payload.find({
      collection: 'enquiries',
      sort: '-createdAt',
      limit: 5,
      depth: 0,
      overrideAccess: true,
    }),
    ...ENQUIRY_STATUSES.map(({ value }) =>
      payload.count({
        collection: 'enquiries',
        where: { status: { equals: value } },
        overrideAccess: true,
      }),
    ),
  ])

  const statusCounts = Object.fromEntries(
    ENQUIRY_STATUSES.map(({ value }, index) => [value, byStatus[index].totalDocs]),
  ) as Record<EnquiryStatus, number>

  return {
    newTodayCount: newToday.totalDocs,
    stillNewCount: statusCounts.new,
    statusCounts,
    recentEnquiries: recent.docs,
  }
}

export type CatalogueSummary = {
  products: number
  drafts: number
  outOfStock: number
  callForRate: number
  categories: number
  brands: number
  customers: number
}

export async function getCatalogueSummary(payload: Payload): Promise<CatalogueSummary> {
  const [products, drafts, outOfStock, callForRate, categories, brands, customers] =
    await Promise.all([
      payload.count({ collection: 'products' }),
      payload.count({ collection: 'products', where: { _status: { equals: 'draft' } } }),
      payload.count({ collection: 'products', where: { inStock: { equals: false } } }),
      payload.count({ collection: 'products', where: { callForRate: { equals: true } } }),
      payload.count({ collection: 'categories' }),
      payload.count({ collection: 'brands' }),
      payload.count({ collection: 'customers' }),
    ])

  return {
    products: products.totalDocs,
    drafts: drafts.totalDocs,
    outOfStock: outOfStock.totalDocs,
    callForRate: callForRate.totalDocs,
    categories: categories.totalDocs,
    brands: brands.totalDocs,
    customers: customers.totalDocs,
  }
}
