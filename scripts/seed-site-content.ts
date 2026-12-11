import fs from 'fs'
import path from 'path'
import { getPayload, type Payload } from 'payload'

import config from '../src/payload.config'
import { toSlug } from '../src/lib/slug'

async function ensureMedia(
  payload: Payload,
  filename: string,
  alt: string,
): Promise<number> {
  const existing = await payload.find({
    collection: 'media',
    where: {
      or: [{ filename: { equals: filename } }, { alt: { equals: alt } }],
    },
    limit: 1,
    depth: 0,
    overrideAccess: true,
  })
  if (existing.docs[0]) {
    return existing.docs[0].id
  }

  const filePath = path.resolve(process.cwd(), 'public/images', filename)
  if (!fs.existsSync(filePath)) {
    throw new Error(`Image not found: ${filePath}`)
  }
  const buffer = fs.readFileSync(filePath)
  const ext = path.extname(filename).toLowerCase()
  const mimetype = ext === '.png' ? 'image/png' : 'image/jpeg'

  const created = await payload.create({
    collection: 'media',
    data: { alt },
    file: {
      data: buffer,
      mimetype,
      name: filename,
      size: buffer.length,
    },
    overrideAccess: true,
  })
  return created.id
}

const BRAND_SEEDS = [
  { name: 'Tata Pipes', file: 'brand-1.jpg' },
  { name: 'Prakash Surya', file: 'brand-2.jpg' },
  { name: 'Finolex Pipes', file: 'brand-3.jpg' },
  { name: 'SVP', file: 'brand-4.jpg' },
  { name: 'Mascot', file: 'brand-5.jpg' },
  { name: 'Lotus', file: 'brand-6.jpg' },
  { name: 'Gupta Cables', file: 'brand-7.jpg' },
  { name: 'Emgee', file: 'brand-12-1.jpg' },
  { name: 'Jain Tubes', file: 'brand-13-1.jpg' },
  { name: 'RK Steel', file: 'brand-14-1.jpg' },
]

const main = async () => {
  const payload = await getPayload({ config })

  // 1. Ensure banner media
  const slide1Id = await ensureMedia(
    payload,
    'sse-slide-1.jpg',
    'Stacked MS and GI casing pipes, blue PVC pipes and threaded collars',
  )
  const slide2Id = await ensureMedia(
    payload,
    'sse-slide-2.jpg',
    'Heavy threaded MS and GI collars ready for site',
  )
  const slide3Id = await ensureMedia(
    payload,
    'sse-slide-3.jpg',
    'Rigid PVC pipes for agriculture and domestic plumbing',
  )
  const stripImgId = await ensureMedia(
    payload,
    'strip.jpg',
    'SSE Hardware borewell pipes strip banner',
  )
  const pvcImgId = await ensureMedia(
    payload,
    'mid.jpg',
    'Blue PVC pipes and grey fittings',
  )
  const yardImgId = await ensureMedia(
    payload,
    'yard.jpg',
    'SSE Hardware yard with stacked casing pipes ready for dispatch',
  )

  // 2. Ensure authorized brands have logos uploaded in Media
  for (const b of BRAND_SEEDS) {
    const logoId = await ensureMedia(payload, b.file, `${b.name} logo`)
    const slug = toSlug(b.name)
    const found = await payload.find({
      collection: 'brands',
      where: { slug: { equals: slug } },
      limit: 1,
      depth: 0,
      overrideAccess: true,
    })
    if (found.docs[0]) {
      if (!found.docs[0].logo) {
        await payload.update({
          collection: 'brands',
          id: found.docs[0].id,
          data: { logo: logoId, showInAuthorizedBrands: true },
          overrideAccess: true,
        })
      }
    } else {
      await payload.create({
        collection: 'brands',
        data: {
          name: b.name,
          slug,
          logo: logoId,
          showInAuthorizedBrands: true,
        },
        overrideAccess: true,
      })
    }
  }

  // 3. Seed Site Content global
  const current = await payload.findGlobal({
    slug: 'site-content',
    depth: 0,
    overrideAccess: true,
  })

  const hasSlides = Array.isArray(current.heroSlides) && current.heroSlides.length > 0
  const hasWhy = Array.isArray(current.whySse?.items) && current.whySse.items.length > 0

  await payload.updateGlobal({
    slug: 'site-content',
    data: {
      heroSlides: hasSlides
        ? current.heroSlides
        : [
            {
              isActive: true,
              image: slide1Id,
              chip: 'All under one roof',
              heading: 'Trusted Borewell MS & GI Casing Pipes',
              headingAccent: 'MS & GI',
              subtitle:
                'Your trusted destination for Borewell Casing, Collars & PVC Pipes and everyday essentials.',
              primaryButtonLabel: 'Enquiry Now',
              primaryButtonLink:
                'https://wa.me/919449775846?text=Hello%20SSE%20Hardware%2C%20I%20would%20like%20to%20enquire',
              secondaryButtonLabel: 'View range',
              secondaryButtonLink: '#categories',
              trustBullets: [
                { label: 'ISI range' },
                { label: 'On-site ready' },
                { label: 'WhatsApp enquiry' },
              ],
            },
            {
              isActive: true,
              image: slide2Id,
              chip: 'Precision fit',
              heading: 'MS & GI Collars Ready for Site',
              headingAccent: 'Collars',
              subtitle:
                'Heavy threaded collars and couplings — stocked for borewell and plumbing works.',
              primaryButtonLabel: 'View Collars',
              primaryButtonLink: '/category/ms-gi-collars',
              secondaryButtonLabel: 'Enquiry Now',
              secondaryButtonLink:
                'https://wa.me/919449775846?text=Hello%20SSE%20Hardware%2C%20I%20would%20like%20to%20enquire%20about%20collars',
              trustBullets: [
                { label: 'Heavy duty' },
                { label: 'Threaded ready' },
                { label: 'WhatsApp enquiry' },
              ],
            },
            {
              isActive: true,
              image: slide3Id,
              chip: 'Everyday reliability',
              heading: 'PVC Pipes for Every Project',
              headingAccent: 'Every Project',
              subtitle:
                'Agriculture & domestic plumbing solutions available under one roof with MS & GI casing range.',
              primaryButtonLabel: 'View PVC Range',
              primaryButtonLink: '/category/pvc-pipes',
              secondaryButtonLabel: 'Enquiry Now',
              secondaryButtonLink:
                'https://wa.me/919449775846?text=Hello%20SSE%20Hardware%2C%20I%20would%20like%20to%20enquire%20about%20PVC%20pipes',
              trustBullets: [
                { label: 'ISI range' },
                { label: 'Domestic & agri' },
                { label: 'WhatsApp enquiry' },
              ],
            },
          ],
      stripBanner: current.stripBanner?.heading
        ? current.stripBanner
        : {
            image: stripImgId,
            chip: 'SSE Hardware',
            heading: 'Trusted Borewell Pipes Under One Roof',
            buttonLabel: 'Explore range',
            buttonLink: '/categories',
          },
      pvcBanner: current.pvcBanner?.heading
        ? current.pvcBanner
        : {
            image: pvcImgId,
            chip: 'Shop by category',
            heading: 'PVC & Casing Pipes',
            subtitle: 'ISI range for borewell, plumbing & site work',
            buttonLabel: 'View more',
            buttonLink: '/category/pvc-pipes',
          },
      yardSupportCta: current.yardSupportCta?.heading
        ? current.yardSupportCta
        : {
            chip: 'Yard support',
            heading: 'Need Ton Quantity or Custom Cutting?',
            subtitle: 'Talk to our yard supervisor for ton rates & same-day loading',
          },
      visitYardsBanner: current.visitYardsBanner?.heading
        ? current.visitYardsBanner
        : {
            image: yardImgId,
            locationLabel: 'K.R. Nagar · Mysore',
            heading: 'Visit Our Yards – Stock Ready to Dispatch',
            subtitle:
              'MS & GI casing, collars and PVC under one roof. Talk to the yard for ton rates and same-day loading.',
          },
      whySse: hasWhy
        ? current.whySse
        : {
            chip: 'Trade authority & reliability',
            heading: 'Why SSE Hardware?',
            subtitle:
              'Direct supplier for drillers, agriculturists and civil infrastructure contracts.',
            items: [
              {
                title: 'Same-day Dispatch',
                icon: 'local_shipping',
                description:
                  'Rapid transport across Mysore, Mandya and Hassan districts directly to your rig.',
              },
              {
                title: 'Assured Quality',
                icon: 'verified',
                description:
                  'Factory mill-test certified pipes with strict wall thickness and tensile guarantees.',
              },
              {
                title: 'Trusted Brands',
                icon: 'workspace_premium',
                description:
                  'Authorized direct stockist for top ISI-compliant pipe and pump systems.',
              },
              {
                title: 'Dedicated Support',
                icon: 'support_agent',
                description:
                  'Practical depth sizing and technical estimation for drillers and property owners.',
              },
            ],
          },
      authorizedBrands: current.authorizedBrands?.heading
        ? current.authorizedBrands
        : {
            heading: 'Authorized Brands',
            subtitle: '100% genuine · ISI certified partners',
          },
    },
    overrideAccess: true,
  })

  console.log('Seeded Site Content (hero slides, promo banners, Why SSE, Authorized Brands) and Brand logos.')
  process.exit(0)
}

main().catch((err) => {
  console.error('Seed failed:', err)
  process.exit(1)
})
