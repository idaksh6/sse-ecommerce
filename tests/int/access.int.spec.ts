// @vitest-environment node
import { randomBytes } from 'crypto'
import { getPayload, type Payload } from 'payload'
import sharp from 'sharp'
import { afterAll, beforeAll, describe, expect, it } from 'vitest'

import config from '@/payload.config'
import type { User } from '@/payload-types'

describe('Access control rules across all collections and globals', () => {
  let payload: Payload
  let adminUser: User
  let createdAdminId: number | null = null
  let catId: number | null = null
  let brandId: number | null = null
  let mediaId: number | null = null
  let pubProductId: number | null = null
  let draftProductId: number | null = null
  let enquiryId: number | null = null
  let rateLimitId: number | null = null

  const suffix = Date.now()
  const mobile = `9${String(suffix).slice(-9)}`
  let prevTopStrip: string | null | undefined

  beforeAll(async () => {
    payload = await getPayload({ config })

    const existing = await payload.find({ collection: 'users', overrideAccess: true, limit: 1 })
    if (existing.docs[0]) {
      adminUser = existing.docs[0]
    } else {
      const created = await payload.create({
        collection: 'users',
        data: {
          email: `vitest-admin-${suffix}@example.test`,
          password: randomBytes(12).toString('hex'),
          name: 'Vitest Admin',
        },
        overrideAccess: true,
      })
      createdAdminId = created.id
      adminUser = created
    }

    const prevSettings = await payload.findGlobal({ slug: 'site-settings', overrideAccess: true })
    prevTopStrip = prevSettings.topStripMessage

    const imgBuf = await sharp({
      create: { width: 400, height: 300, channels: 3, background: { r: 107, g: 46, b: 142 } },
    })
      .png()
      .toBuffer()

    const media = await payload.create({
      collection: 'media',
      data: { alt: `Access Media ${suffix}` },
      file: {
        data: imgBuf,
        mimetype: 'image/png',
        name: `access-${suffix}.png`,
        size: imgBuf.length,
      },
      overrideAccess: true,
    })
    mediaId = media.id

    const cat = await payload.create({
      collection: 'categories',
      data: { name: `AccessCat ${suffix}` } as never,
      overrideAccess: true,
    })
    catId = cat.id

    const brand = await payload.create({
      collection: 'brands',
      data: { name: `AccessBrand ${suffix}` } as never,
      overrideAccess: true,
    })
    brandId = brand.id

    const pubProd = await payload.create({
      collection: 'products',
      data: {
        name: `AccessPub ${suffix}`,
        category: cat.id,
        brand: brand.id,
        _status: 'published',
        callForRate: false,
        sizes: [{ size: '6 inch', rate: 900, unit: 'per metre' }],
      } as never,
      overrideAccess: true,
    })
    pubProductId = pubProd.id

    const draftProd = await payload.create({
      collection: 'products',
      data: {
        name: `AccessDraft ${suffix}`,
        category: cat.id,
        brand: brand.id,
        _status: 'draft',
        callForRate: false,
        sizes: [{ size: '6 inch', rate: 900, unit: 'per metre' }],
      } as never,
      overrideAccess: true,
    })
    draftProductId = draftProd.id

    const enquiry = await payload.create({
      collection: 'enquiries',
      data: {
        name: 'Test Customer',
        mobile,
        place: 'Mysore',
        source: 'cart',
        status: 'new',
        items: [
          {
            product: pubProd.id,
            productName: pubProd.name,
            size: '6 inch',
            qty: 2,
            unit: 'per metre',
            rate: 900,
          },
        ],
      } as never,
      overrideAccess: true,
    })
    enquiryId = enquiry.id

    const rl = await payload.create({
      collection: 'enquiry-rate-limits',
      data: { keyHash: `vitest-${suffix}`, kind: 'mobile' },
      overrideAccess: true,
    })
    rateLimitId = rl.id
  })

  afterAll(async () => {
    if (enquiryId) await payload.delete({ collection: 'enquiries', id: enquiryId, overrideAccess: true }).catch(() => {})
    if (rateLimitId) await payload.delete({ collection: 'enquiry-rate-limits', id: rateLimitId, overrideAccess: true }).catch(() => {})
    if (pubProductId) await payload.delete({ collection: 'products', id: pubProductId, overrideAccess: true }).catch(() => {})
    if (draftProductId) await payload.delete({ collection: 'products', id: draftProductId, overrideAccess: true }).catch(() => {})
    if (brandId) await payload.delete({ collection: 'brands', id: brandId, overrideAccess: true }).catch(() => {})
    if (catId) await payload.delete({ collection: 'categories', id: catId, overrideAccess: true }).catch(() => {})
    if (mediaId) await payload.delete({ collection: 'media', id: mediaId, overrideAccess: true }).catch(() => {})
    if (createdAdminId) await payload.delete({ collection: 'users', id: createdAdminId, overrideAccess: true }).catch(() => {})
    if (prevTopStrip !== undefined) {
      await payload
        .updateGlobal({
          slug: 'site-settings',
          data: { topStripMessage: prevTopStrip },
          overrideAccess: true,
        })
        .catch(() => {})
    }
  })

  it('users: blocks logged-out read/create/update/delete; allows signed-in Admin', async () => {
    await expect(payload.find({ collection: 'users', overrideAccess: false })).rejects.toThrow()
    await expect(
      payload.create({
        collection: 'users',
        data: { email: `unauth-${suffix}@example.test`, password: 'x'.repeat(16) },
        overrideAccess: false,
      }),
    ).rejects.toThrow()
    await expect(
      payload.update({
        collection: 'users',
        id: adminUser.id,
        data: { name: 'Hacked' },
        overrideAccess: false,
      }),
    ).rejects.toThrow()
    await expect(
      payload.delete({ collection: 'users', id: adminUser.id, overrideAccess: false }),
    ).rejects.toThrow()

    const adminList = await payload.find({
      collection: 'users',
      overrideAccess: false,
      user: adminUser,
    })
    expect(adminList.totalDocs).toBeGreaterThanOrEqual(1)
  })

  it('media, categories, brands: public can read, cannot write; Admin can update', async () => {
    const pubMedia = await payload.findByID({
      collection: 'media',
      id: mediaId!,
      overrideAccess: false,
    })
    expect(pubMedia.id).toBe(mediaId)

    await expect(
      payload.update({
        collection: 'media',
        id: mediaId!,
        data: { alt: 'Hacked' },
        overrideAccess: false,
      }),
    ).rejects.toThrow()
    await expect(
      payload.delete({ collection: 'media', id: mediaId!, overrideAccess: false }),
    ).rejects.toThrow()

    const pubCat = await payload.findByID({
      collection: 'categories',
      id: catId!,
      overrideAccess: false,
    })
    expect(pubCat.id).toBe(catId)

    await expect(
      payload.create({
        collection: 'categories',
        data: { name: `UnauthCat ${suffix}` } as never,
        overrideAccess: false,
      }),
    ).rejects.toThrow()
    await expect(
      payload.update({
        collection: 'categories',
        id: catId!,
        data: { name: 'Hacked' },
        overrideAccess: false,
      }),
    ).rejects.toThrow()

    await expect(
      payload.create({
        collection: 'brands',
        data: { name: `UnauthBrand ${suffix}` } as never,
        overrideAccess: false,
      }),
    ).rejects.toThrow()

    const updatedCat = await payload.update({
      collection: 'categories',
      id: catId!,
      data: { sortOrder: 5 },
      overrideAccess: false,
      user: adminUser,
    })
    expect(updatedCat.sortOrder).toBe(5)
  })

  it('products: public reads published only and cannot write; Admin reads drafts & published', async () => {
    const publicList = await payload.find({
      collection: 'products',
      where: { id: { in: [pubProductId!, draftProductId!] } },
      overrideAccess: false,
    })
    expect(publicList.totalDocs).toBe(1)
    expect(publicList.docs[0].id).toBe(pubProductId)

    await expect(
      payload.create({
        collection: 'products',
        data: {
          name: `UnauthProd ${suffix}`,
          category: catId!,
          sizes: [{ size: '4 inch', rate: 100, unit: 'per piece' }],
        } as never,
        overrideAccess: false,
      }),
    ).rejects.toThrow()

    await expect(
      payload.update({
        collection: 'products',
        id: pubProductId!,
        data: { inStock: false },
        overrideAccess: false,
      }),
    ).rejects.toThrow()

    const adminList = await payload.find({
      collection: 'products',
      where: { id: { in: [pubProductId!, draftProductId!] } },
      overrideAccess: false,
      user: adminUser,
    })
    expect(adminList.totalDocs).toBe(2)
  })

  it('enquiries: public cannot read, create, update, or delete; Admin can update status/notes only', async () => {
    await expect(payload.find({ collection: 'enquiries', overrideAccess: false })).rejects.toThrow()
    await expect(
      payload.findByID({ collection: 'enquiries', id: enquiryId!, overrideAccess: false }),
    ).rejects.toThrow()
    await expect(
      payload.create({
        collection: 'enquiries',
        data: {
          name: 'Unauth',
          mobile,
          place: 'Mysore',
          items: [{ productName: 'Pipe', size: '6 inch', qty: 1 }],
        } as never,
        overrideAccess: false,
      }),
    ).rejects.toThrow()
    await expect(
      payload.update({
        collection: 'enquiries',
        id: enquiryId!,
        data: { status: 'won' },
        overrideAccess: false,
      }),
    ).rejects.toThrow()
    await expect(
      payload.delete({ collection: 'enquiries', id: enquiryId!, overrideAccess: false }),
    ).rejects.toThrow()

    const adminEnq = await payload.update({
      collection: 'enquiries',
      id: enquiryId!,
      data: { status: 'quoted', staffNotes: 'Sent rate', name: 'Tampered' },
      overrideAccess: false,
      user: adminUser,
    })
    expect(adminEnq.status).toBe('quoted')
    expect(adminEnq.staffNotes).toBe('Sent rate')
    expect(adminEnq.name).toBe('Test Customer')
  })

  it('enquiry-rate-limits: inaccessible to both public and Admin via normal access', async () => {
    await expect(
      payload.find({ collection: 'enquiry-rate-limits', overrideAccess: false }),
    ).rejects.toThrow()
    await expect(
      payload.find({ collection: 'enquiry-rate-limits', overrideAccess: false, user: adminUser }),
    ).rejects.toThrow()
  })

  it('site-settings global: public cannot read or update; Admin can read and update', async () => {
    await expect(
      payload.findGlobal({ slug: 'site-settings', overrideAccess: false }),
    ).rejects.toThrow()
    await expect(
      payload.updateGlobal({
        slug: 'site-settings',
        data: { topStripMessage: 'Hacked' },
        overrideAccess: false,
      }),
    ).rejects.toThrow()

    const updated = await payload.updateGlobal({
      slug: 'site-settings',
      data: { topStripMessage: `Test Strip ${suffix}` },
      overrideAccess: false,
      user: adminUser,
    })
    expect(updated.topStripMessage).toBe(`Test Strip ${suffix}`)
  })

  it('site-content global: public cannot read or update; Admin can read and update', async () => {
    await expect(
      payload.findGlobal({ slug: 'site-content', overrideAccess: false }),
    ).rejects.toThrow()
    await expect(
      payload.updateGlobal({
        slug: 'site-content',
        data: { stripBanner: { heading: 'Hacked' } },
        overrideAccess: false,
      }),
    ).rejects.toThrow()

    const content = await payload.findGlobal({
      slug: 'site-content',
      overrideAccess: false,
      user: adminUser,
    })
    expect(content).toBeTruthy()
  })
})
