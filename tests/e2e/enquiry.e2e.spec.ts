import { randomBytes } from 'crypto'
import { expect, test } from '@playwright/test'
import { getPayload, type Payload } from 'payload'

import config from '../../src/payload.config'
import { hashRateLimitKey } from '../../src/lib/rate-limit'

test.describe('End-to-end enquiry flow', () => {
  let payload: Payload
  const suffix = Date.now()
  const adminEmail = `e2e-admin-${suffix}@example.test`
  const adminPassword = randomBytes(12).toString('hex')
  const cartMobile = `9${String(suffix).slice(-9)}`
  const quickMobile = `8${String(suffix).slice(-9)}`
  const testIp = `198.51.${(Math.floor(suffix / 250) % 250) + 1}.${(suffix % 250) + 1}`

  let adminUserId: number | null = null
  let catId: number | null = null
  let p1Id: number | null = null
  let p1Slug = ''
  let p1Name = ''
  let p2Id: number | null = null
  let p2Slug = ''
  let p2Name = ''

  let prevSettings: {
    enquiryEmail?: string | null
    yards?: {
      name: string
      address: string
      phone: string
      whatsapp?: string | null
      timings?: string | null
      mapLink?: string | null
    }[]
  } | null = null

  test.beforeAll(async () => {
    payload = await getPayload({ config })

    const admin = await payload.create({
      collection: 'users',
      data: { email: adminEmail, password: adminPassword, name: 'E2E Admin' },
      overrideAccess: true,
    })
    adminUserId = admin.id

    const settings = await payload.findGlobal({ slug: 'site-settings', overrideAccess: true })
    prevSettings = {
      enquiryEmail: settings.enquiryEmail ?? null,
      yards: (settings.yards ?? []).map(({ name, address, phone, whatsapp, timings, mapLink }) => ({
        name,
        address,
        phone,
        whatsapp,
        timings,
        mapLink,
      })),
    }

    await payload.updateGlobal({
      slug: 'site-settings',
      data: {
        enquiryEmail: 'e2e-alerts@sse-test.example.com',
        yards: [
          {
            name: 'E2E KR Nagar Yard',
            address: 'Main Road, KR Nagar',
            phone: '9449775846',
            whatsapp: '9449775846',
          },
        ],
      },
      overrideAccess: true,
    })

    const cat = await payload.create({
      collection: 'categories',
      data: { name: `E2E Pipes ${suffix}` } as never,
      overrideAccess: true,
    })
    catId = cat.id

    const p1 = await payload.create({
      collection: 'products',
      data: {
        name: `E2E MS Casing ${suffix}`,
        category: cat.id,
        shortSpec: 'Heavy IS 4270 casing',
        _status: 'published',
        inStock: true,
        callForRate: false,
        sizes: [
          { size: '5 inch', rate: 720, unit: 'per metre' },
          { size: '6 inch', rate: 950, unit: 'per metre' },
        ],
      } as never,
      overrideAccess: true,
    })
    p1Id = p1.id
    p1Slug = p1.slug
    p1Name = p1.name

    const p2 = await payload.create({
      collection: 'products',
      data: {
        name: `E2E GI Collar ${suffix}`,
        category: cat.id,
        shortSpec: 'Galvanized collar',
        _status: 'published',
        inStock: true,
        callForRate: true,
        sizes: [{ size: '6 inch', unit: 'per piece' }],
      } as never,
      overrideAccess: true,
    })
    p2Id = p2.id
    p2Slug = p2.slug
    p2Name = p2.name
  })

  test.afterAll(async () => {
    const enqs = await payload.find({
      collection: 'enquiries',
      where: { mobile: { in: [cartMobile, quickMobile] } },
      overrideAccess: true,
    })
    for (const e of enqs.docs) {
      await payload.delete({ collection: 'enquiries', id: e.id, overrideAccess: true }).catch(() => {})
    }

    await payload
      .delete({
        collection: 'enquiry-rate-limits',
        where: {
          keyHash: {
            in: [
              hashRateLimitKey('mobile', cartMobile),
              hashRateLimitKey('mobile', quickMobile),
              hashRateLimitKey('ip', testIp),
            ],
          },
        },
        overrideAccess: true,
      })
      .catch(() => {})

    if (p1Id) await payload.delete({ collection: 'products', id: p1Id, overrideAccess: true }).catch(() => {})
    if (p2Id) await payload.delete({ collection: 'products', id: p2Id, overrideAccess: true }).catch(() => {})
    if (catId) await payload.delete({ collection: 'categories', id: catId, overrideAccess: true }).catch(() => {})
    if (adminUserId) await payload.delete({ collection: 'users', id: adminUserId, overrideAccess: true }).catch(() => {})

    if (prevSettings) {
      await payload
        .updateGlobal({
          slug: 'site-settings',
          data: prevSettings,
          overrideAccess: true,
        })
        .catch(() => {})
    }
  })

  test('adds 2 products to cart, submits enquiry, sees thank-you, verifies in admin', async ({
    page,
  }) => {
    await page.setExtraHTTPHeaders({ 'x-forwarded-for': testIp })
    // 1. Visit product 1, check WhatsApp & tel links, and add to cart
    await page.goto(`/product/${p1Slug}`)
    await page.waitForLoadState('networkidle')
    const waLink = page.getByRole('link', { name: 'Enquire on WhatsApp' })
    await expect(waLink).toBeVisible()
    const waHref = await waLink.getAttribute('href')
    expect(waHref).toContain('https://wa.me/919449775846?text=')
    expect(decodeURIComponent(waHref ?? '')).toContain(`${p1Name} (5 inch) x 1`)

    await expect(page.getByRole('link', { name: /Call 9449775846/i })).toHaveAttribute(
      'href',
      'tel:9449775846',
    )

    await page.locator('form').first().getByRole('button', { name: 'Add to Cart' }).click()
    await expect(page.getByRole('link', { name: 'Cart (1)' })).toBeVisible()

    // 2. Visit product 2 and add to cart
    await page.goto(`/product/${p2Slug}`)
    await page.waitForLoadState('networkidle')
    await page.locator('form').first().getByRole('button', { name: 'Add to Cart' }).click()
    await expect(page.getByRole('link', { name: 'Cart (2)' })).toBeVisible()

    // 3. Reload /cart and verify items persist
    await page.goto('/cart')
    await page.reload()
    await expect(page.getByRole('link', { name: p1Name })).toBeVisible()
    await expect(page.getByRole('link', { name: p2Name })).toBeVisible()

    // 4. Click Send Inquiry and submit enquiry form
    await page.getByRole('button', { name: 'Send Inquiry' }).click()
    await page.locator('input[name="name"]').fill('E2E Customer')
    await page.locator('input[name="mobile"]').fill(cartMobile)
    await page.locator('input[name="place"]').fill('KR Nagar')
    await page.locator('textarea[name="note"]').fill('Send rates today')
    await page.getByRole('button', { name: 'Submit Enquiry' }).click()

    await expect(page).toHaveURL(/\/thank-you\?ref=SSE-/, { timeout: 20000 })
    const refText = await page.locator('code').first().textContent()
    expect(refText).toMatch(/^SSE-\d{8}-[A-F0-9]{4}$/)
    await expect(page.locator('#main').getByText('9449775846')).toBeVisible()
    await expect(page.getByRole('link', { name: 'Cart (0)' })).toBeVisible()

    // 5. Log into /admin/login (testing password eye toggle) and verify enquiry in admin
    await page.goto('/admin/login')
    const pwInput = page.locator('#field-password')
    await expect(pwInput).toHaveAttribute('type', 'password')
    await page.getByRole('button', { name: 'Show password' }).click()
    await expect(pwInput).toHaveAttribute('type', 'text')

    await page.fill('#field-email', adminEmail)
    await pwInput.fill(adminPassword)
    await page.getByRole('button', { name: 'Login' }).click()
    await expect(page).toHaveURL(/\/admin$/, { timeout: 20000 })

    await expect(page.getByText('Enquiry Overview')).toBeVisible()
    await expect(page.getByText(refText!)).toBeVisible()

    // Open enquiry detail view
    await page.goto('/admin/collections/enquiries')
    await page.locator('tbody tr', { hasText: refText! }).locator('a').first().click()
    await expect(page.getByText(`Enquired Items (2)`)).toBeVisible()
    await expect(page.getByRole('link', { name: 'Call Customer' })).toHaveAttribute(
      'href',
      `tel:${cartMobile}`,
    )
    await expect(page.getByRole('link', { name: 'WhatsApp' })).toHaveAttribute(
      'href',
      new RegExp(`^https://wa\\.me/91${cartMobile}\\?text=`),
    )
  })

  test('submits quick enquiry from product page with source=product_page', async ({ page }) => {
    await page.setExtraHTTPHeaders({ 'x-forwarded-for': testIp })
    await page.goto(`/product/${p1Slug}`)
    await page.waitForLoadState('networkidle')
    await page.getByRole('link', { name: 'Inquire Now' }).click()
    await expect(page).toHaveURL(new RegExp(`/inquiry\\?product=${p1Slug}`), { timeout: 20000 })
    const quickForm = page.locator('form').first()
    await quickForm.locator('input[name="name"]').fill('Quick E2E Buyer')
    await quickForm.locator('input[name="mobile"]').fill(quickMobile)
    await quickForm.locator('input[name="place"]').fill('Mysore')
    await quickForm.getByRole('button', { name: 'Send Quick Enquiry' }).click()

    await expect(page).toHaveURL(/\/thank-you\?ref=SSE-/, { timeout: 20000 })
    const refText = await page.locator('code').first().textContent()
    expect(refText).toMatch(/^SSE-\d{8}-[A-F0-9]{4}$/)

    const saved = await payload.find({
      collection: 'enquiries',
      where: { mobile: { equals: quickMobile } },
      overrideAccess: true,
    })
    expect(saved.totalDocs).toBe(1)
    expect(saved.docs[0].source).toBe('product_page')
  })
})
