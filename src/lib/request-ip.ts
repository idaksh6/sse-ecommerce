import { headers } from 'next/headers'

/** Extracts the client IP address from request headers (or null if absent). */
export async function getRequestClientIp(): Promise<string | null> {
  const hdrs = await headers()
  const forwarded = hdrs.get('x-forwarded-for')
  if (forwarded) {
    const first = forwarded.split(',')[0]?.trim()
    if (first) return first
  }
  const realIp = hdrs.get('x-real-ip')?.trim()
  return realIp || null
}
