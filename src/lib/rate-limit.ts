import { createHash } from 'crypto'
import type { Payload } from 'payload'

export const MAX_ENQUIRIES_PER_MOBILE_PER_HOUR = 3
export const MAX_ENQUIRIES_PER_IP_PER_HOUR = 5
const WINDOW_MS = 60 * 60 * 1000

export function hashRateLimitKey(kind: 'mobile' | 'ip', value: string): string {
  const salt = process.env.PAYLOAD_SECRET || 'sse-rate-limit-fallback'
  return createHash('sha256').update(`${salt}:${kind}:${value}`).digest('hex')
}

export type RateLimitCheckResult =
  | { allowed: true }
  | { allowed: false; reason: 'mobile' | 'ip'; message: string }

async function getYardCallHint(payload: Payload): Promise<string> {
  try {
    const settings = await payload.findGlobal({ slug: 'site-settings', overrideAccess: true })
    const phones = (settings.yards ?? []).map((y) => y.phone).filter(Boolean)
    if (phones.length > 0) {
      return ` Please call us directly at ${phones.join(' / ')}.`
    }
  } catch {
    // Ignore settings read failure and return generic call hint
  }
  return ' Please call us directly for immediate assistance.'
}

/** Checks mobile (max 3/hr) and hashed IP (max 5/hr) sliding-window limits in Postgres. */
export async function checkEnquiryRateLimit(
  payload: Payload,
  params: { mobile: string; ip?: string | null },
): Promise<RateLimitCheckResult> {
  const sinceIso = new Date(Date.now() - WINDOW_MS).toISOString()

  const mobileHash = hashRateLimitKey('mobile', params.mobile)
  const mobileCount = await payload.count({
    collection: 'enquiry-rate-limits',
    where: {
      and: [{ keyHash: { equals: mobileHash } }, { createdAt: { greater_than_equal: sinceIso } }],
    },
    overrideAccess: true,
  })

  if (mobileCount.totalDocs >= MAX_ENQUIRIES_PER_MOBILE_PER_HOUR) {
    const callHint = await getYardCallHint(payload)
    return {
      allowed: false,
      reason: 'mobile',
      message: `We have already received ${MAX_ENQUIRIES_PER_MOBILE_PER_HOUR} enquiries from this mobile number in the last hour.${callHint}`,
    }
  }

  const cleanIp = params.ip?.trim()
  if (cleanIp) {
    const ipHash = hashRateLimitKey('ip', cleanIp)
    const ipCount = await payload.count({
      collection: 'enquiry-rate-limits',
      where: {
        and: [{ keyHash: { equals: ipHash } }, { createdAt: { greater_than_equal: sinceIso } }],
      },
      overrideAccess: true,
    })

    if (ipCount.totalDocs >= MAX_ENQUIRIES_PER_IP_PER_HOUR) {
      const callHint = await getYardCallHint(payload)
      return {
        allowed: false,
        reason: 'ip',
        message: `Too many enquiries were sent from your connection in the last hour.${callHint}`,
      }
    }
  }

  return { allowed: true }
}

/** Records a successful enquiry submission against mobile and hashed IP windows. */
export async function recordEnquiryRateLimit(
  payload: Payload,
  params: { mobile: string; ip?: string | null },
): Promise<void> {
  const mobileHash = hashRateLimitKey('mobile', params.mobile)
  await payload.create({
    collection: 'enquiry-rate-limits',
    data: { keyHash: mobileHash, kind: 'mobile' },
    overrideAccess: true,
  })

  const cleanIp = params.ip?.trim()
  if (cleanIp) {
    const ipHash = hashRateLimitKey('ip', cleanIp)
    await payload.create({
      collection: 'enquiry-rate-limits',
      data: { keyHash: ipHash, kind: 'ip' },
      overrideAccess: true,
    })
  }
}
