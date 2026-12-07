/** Strips spaces, dashes, parentheses, and +91/91/0 prefixes from Indian mobile numbers. */
export function normalizeIndianMobile(raw: string): string {
  const digits = raw.replace(/[\s\-()]/g, '')
  if (digits.startsWith('+91') && digits.length === 13) return digits.slice(3)
  if (digits.startsWith('91') && digits.length === 12) return digits.slice(2)
  if (digits.startsWith('0') && digits.length === 11) return digits.slice(1)
  return digits
}

/** Checks that the normalized number is a valid 10-digit Indian mobile starting with 6–9. */
export function isValidIndianMobile(raw: string): boolean {
  return /^[6-9]\d{9}$/.test(normalizeIndianMobile(raw))
}
