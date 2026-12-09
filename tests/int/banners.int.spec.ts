// @vitest-environment node
import type { PayloadRequest } from 'payload'
import { getPayload, type Payload } from 'payload'
import sharp from 'sharp'
import { afterAll, beforeAll, describe, expect, it } from 'vitest'

import {
  HERO_BANNER_RULES,
  validateBannerLink,
  validateBannerMediaValue,
} from '@/lib/banner-validation'
import config from '@/payload.config'

describe('Hero and promo banner restrictions in Site Content', () => {
  let payload: Payload
  const suffix = Date.now()
  let validBannerId: number | null = null
  let smallBannerId: number | null = null
  let portraitBannerId: number | null = null
  let prevHeroSlides: unknown[] = []

  beforeAll(async () => {
    payload = await getPayload({ config })

    const prevContent = await payload.findGlobal({
      slug: 'site-content',
      depth: 0,
      overrideAccess: true,
    })
    prevHeroSlides = prevContent.heroSlides ?? []

    const makeMedia = async (name: string, width: number, height: number) => {
      const buf = await sharp({
        create: { width, height, channels: 3, background: { r: 13, g: 110, b: 100 } },
      })
        .jpeg({ quality: 80 })
        .toBuffer()

      const created = await payload.create({
        collection: 'media',
        data: { alt: `${name}-${suffix}` },
        file: {
          data: buf,
          mimetype: 'image/jpeg',
          name: `${name}-${suffix}.jpg`,
          size: buf.length,
        },
        overrideAccess: true,
      })
      return created.id
    }

    validBannerId = await makeMedia('banner-valid', 1280, 720)
    smallBannerId = await makeMedia('banner-small', 800, 400)
    portraitBannerId = await makeMedia('banner-portrait', 1200, 1400)
  })

  afterAll(async () => {
    await payload
      .updateGlobal({
        slug: 'site-content',
        data: { heroSlides: prevHeroSlides as never },
        overrideAccess: true,
      })
      .catch(() => {})

    for (const id of [validBannerId, smallBannerId, portraitBannerId]) {
      if (id) {
        await payload.delete({ collection: 'media', id, overrideAccess: true }).catch(() => {})
      }
    }
  })

  it('allows up to 5 valid landscape hero slides', async () => {
    const slides = Array.from({ length: 5 }, (_, idx) => ({
      isActive: true,
      image: validBannerId!,
      chip: `Slide ${idx + 1}`,
      heading: `Banner Heading ${idx + 1}`,
      headingAccent: 'Heading',
      subtitle: 'Quality borewell pipes under one roof.',
      primaryButtonLabel: 'View Range',
      primaryButtonLink: '/categories',
    }))

    const updated = await payload.updateGlobal({
      slug: 'site-content',
      data: { heroSlides: slides },
      overrideAccess: true,
    })

    expect(updated.heroSlides).toHaveLength(5)
  })

  it('rejects more than 5 hero slides', async () => {
    const sixSlides = Array.from({ length: 6 }, (_, idx) => ({
      isActive: true,
      image: validBannerId!,
      heading: `Too Many ${idx + 1}`,
    }))

    await expect(
      payload.updateGlobal({
        slug: 'site-content',
        data: { heroSlides: sixSlides },
        overrideAccess: true,
      }),
    ).rejects.toThrow()
  })

  it('rejects hero banner images smaller than 1200x500 px', async () => {
    await expect(
      payload.updateGlobal({
        slug: 'site-content',
        data: {
          heroSlides: [
            {
              isActive: true,
              image: smallBannerId!,
              heading: 'Small Image Test',
            },
          ],
        },
        overrideAccess: true,
      }),
    ).rejects.toThrow()
  })

  it('rejects non-landscape portrait banner images', async () => {
    await expect(
      payload.updateGlobal({
        slug: 'site-content',
        data: {
          heroSlides: [
            {
              isActive: true,
              image: portraitBannerId!,
              heading: 'Portrait Image Test',
            },
          ],
        },
        overrideAccess: true,
      }),
    ).rejects.toThrow()
  })

  it('rejects files larger than 2 MB and unsafe javascript: links', async () => {
    const fakeReq = {
      payload: {
        findByID: async () => ({
          width: 1600,
          height: 900,
          filesize: 2.5 * 1024 * 1024,
          mimeType: 'image/jpeg',
        }),
      },
    } as unknown as PayloadRequest

    const sizeResult = await validateBannerMediaValue(999, HERO_BANNER_RULES, fakeReq)
    expect(typeof sizeResult).toBe('string')
    expect(sizeResult).toContain('maximum allowed file size is 2 MB')

    const linkError = validateBannerLink('javascript:alert(1)', {} as never)
    expect(typeof linkError).toBe('string')
    expect(validateBannerLink('/categories', {} as never)).toBe(true)
    expect(validateBannerLink('https://wa.me/919449775846', {} as never)).toBe(true)
  })
})
