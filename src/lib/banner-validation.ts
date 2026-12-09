import type { PayloadRequest, TextFieldSingleValidation } from 'payload'

export const MAX_HERO_SLIDES = 5

export type BannerMediaRules = {
  label: string
  minWidth: number
  minHeight: number
  minAspectRatio: number
  maxAspectRatio: number
  maxBytes: number
}

export const HERO_BANNER_RULES: BannerMediaRules = {
  label: 'Hero slide image',
  minWidth: 1200,
  minHeight: 500,
  minAspectRatio: 1.4,
  maxAspectRatio: 2.6,
  maxBytes: 2 * 1024 * 1024,
}

export const PROMO_BANNER_RULES: BannerMediaRules = {
  label: 'Promo banner image',
  minWidth: 1200,
  minHeight: 250,
  minAspectRatio: 1.6,
  maxAspectRatio: 6.5,
  maxBytes: 2 * 1024 * 1024,
}

export function extractMediaId(value: unknown): number | string | null {
  if (value == null) return null
  if (typeof value === 'number' || typeof value === 'string') return value
  if (typeof value === 'object' && 'id' in value) {
    const id = (value as { id?: unknown }).id
    if (typeof id === 'number' || typeof id === 'string') return id
  }
  return null
}

/** Validates image dimensions, aspect ratio, and file size against banner rules. */
export async function validateBannerMediaValue(
  value: unknown,
  rules: BannerMediaRules,
  req?: PayloadRequest,
): Promise<true | string> {
  const mediaId = extractMediaId(value)
  if (mediaId == null) return true
  if (!req?.payload) return true

  let media: {
    width?: number | null
    height?: number | null
    filesize?: number | null
    mimeType?: string | null
  } | null = null

  try {
    media = await req.payload.findByID({
      collection: 'media',
      id: mediaId,
      depth: 0,
      overrideAccess: true,
      req,
    })
  } catch {
    return `${rules.label} was not found in Media.`
  }

  if (!media) {
    return `${rules.label} was not found in Media.`
  }

  if (media.mimeType && !media.mimeType.startsWith('image/')) {
    return `${rules.label} must be an image file (JPEG, PNG, WebP, or AVIF).`
  }

  if (typeof media.filesize === 'number' && media.filesize > rules.maxBytes) {
    const maxMb = (rules.maxBytes / (1024 * 1024)).toFixed(1).replace(/\.0$/, '')
    const actualMb = (media.filesize / (1024 * 1024)).toFixed(2)
    return `${rules.label} is ${actualMb} MB; maximum allowed file size is ${maxMb} MB.`
  }

  const width = media.width ?? 0
  const height = media.height ?? 0
  if (width < rules.minWidth || height < rules.minHeight) {
    return `${rules.label} must be at least ${rules.minWidth}×${rules.minHeight} px (uploaded image is ${width}×${height} px).`
  }

  const ratio = width / height
  if (ratio < rules.minAspectRatio || ratio > rules.maxAspectRatio) {
    return `${rules.label} must be a landscape banner (aspect ratio between ${rules.minAspectRatio}:1 and ${rules.maxAspectRatio}:1; uploaded image is ${ratio.toFixed(2)}:1).`
  }

  return true
}

/** Ensures banner CTA links use safe relative paths, anchors, or http(s)/tel URLs. */
export const validateBannerLink: TextFieldSingleValidation = (value) => {
  if (!value || !value.trim()) return true
  const clean = value.trim()
  if (clean.startsWith('#')) return true
  if (clean.startsWith('/') && !clean.startsWith('//')) return true
  if (/^https?:\/\/.+/i.test(clean)) return true
  if (/^tel:[+\d\s()-]+$/i.test(clean)) return true
  return 'Link must start with /, #, https://, http://, or tel:.'
}
