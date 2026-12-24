/** Used on contact buttons until yards are added in Site Settings. */
export const DEFAULT_YARD = {
  id: null,
  name: 'Head Office',
  address: 'Behind H.P Petrol Pump, Hunsur Road, K.R. Nagar – 571602',
  phone: '9449775846',
  whatsapp: '9449775846',
  timings: null,
}

/** Normalizes a phone/WhatsApp number to digits suitable for wa.me links. */
export function toWhatsAppDigits(raw: string | null | undefined): string | null {
  if (!raw) return null
  const digits = raw.replace(/\D/g, '')
  if (/^[6-9]\d{9}$/.test(digits)) return `91${digits}`
  if (/^0[6-9]\d{9}$/.test(digits)) return `91${digits.slice(1)}`
  if (digits.length >= 8) return digits
  return null
}

/** Builds a tel: link from a configured yard phone number. */
export function buildTelLink(raw: string | null | undefined): string | null {
  if (!raw) return null
  const trimmed = raw.trim()
  const hasPlus = trimmed.startsWith('+')
  const digits = trimmed.replace(/\D/g, '')
  if (digits.length < 6) return null
  return `tel:${hasPlus ? '+' : ''}${digits}`
}

export type WhatsAppLinkInput = {
  phone: string | null | undefined
  productName?: string
  size?: string
  qty?: number
  customText?: string
}

/** Builds a pre-filled https://wa.me/... link for a product enquiry or general contact. */
export function buildWhatsAppLink(input: WhatsAppLinkInput): string | null {
  const digits = toWhatsAppDigits(input.phone)
  if (!digits) return null

  let message = input.customText?.trim()
  if (!message) {
    if (input.productName) {
      const sizePart = input.size ? ` (${input.size})` : ''
      const qtyPart = input.qty ? ` x ${input.qty}` : ''
      message = `Hi SSE Hardware, I would like a quote for ${input.productName}${sizePart}${qtyPart}.`
    } else {
      message = 'Hi SSE Hardware, I have a product enquiry.'
    }
  }

  return `https://wa.me/${digits}?text=${encodeURIComponent(message)}`
}
