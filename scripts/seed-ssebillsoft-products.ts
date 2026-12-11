import fs from 'fs'
import path from 'path'
import { getPayload, type Payload } from 'payload'

import config from '../src/payload.config'

async function ensureMedia(payload: Payload, relPath: string, alt: string): Promise<number> {
  const filename = path.basename(relPath)
  const existing = await payload.find({
    collection: 'media',
    where: {
      or: [{ filename: { equals: filename } }, { alt: { equals: alt } }],
    },
    limit: 1,
    depth: 0,
    overrideAccess: true,
  })
  if (existing.docs[0]) return existing.docs[0].id

  const filePath = path.resolve(process.cwd(), 'public/images', relPath)
  if (!fs.existsSync(filePath)) {
    throw new Error(`Image not found: ${filePath}`)
  }
  const buffer = fs.readFileSync(filePath)
  const created = await payload.create({
    collection: 'media',
    data: { alt },
    file: {
      data: buffer,
      mimetype: 'image/jpeg',
      name: filename,
      size: buffer.length,
    },
    overrideAccess: true,
  })
  return created.id
}

async function getCategoryId(payload: Payload, slug: string): Promise<number | null> {
  const res = await payload.find({
    collection: 'categories',
    where: { slug: { equals: slug } },
    limit: 1,
    depth: 0,
    overrideAccess: true,
  })
  return res.docs[0]?.id ?? null
}

async function run() {
  const payload = await getPayload({ config })

  const pipeFittingsId = await getCategoryId(payload, 'pipe-fittings')
  const hardwareEssentialsId = await getCategoryId(payload, 'hardware-essentials')
  const pvcPipesId = await getCategoryId(payload, 'pvc-pipes')

  const items = [
    {
      name: 'Cement Box & NRV Valve',
      slug: 'cement-box-nrv-valve',
      categoryId: pipeFittingsId,
      imageRel: 'products/cement-box-nrv.jpg',
      alt: 'Cement Box & NRV Valve',
      shortSpec: 'Heavy-duty meter enclosure box & cast-iron NRV valve',
      tags: ['borewell', 'fittings', 'plumbing'] as const,
      sizes: [
        { size: '50 mm (2 inch)', classOrThickness: 'Cast Iron NRV + Box', rate: 1450, unit: 'per piece' as const },
        { size: '65 mm (2.5 inch)', classOrThickness: 'Heavy Duty NRV', rate: 1850, unit: 'per piece' as const },
      ],
    },
    {
      name: 'Arc Welding Rods (AWS E7018)',
      slug: 'arc-welding-rods-e7018',
      categoryId: hardwareEssentialsId,
      imageRel: 'products/arc-welding-rods.jpg',
      alt: 'Arc Welding Rods AWS E7018',
      shortSpec: 'Low-hydrogen AWS E7018 welding electrodes for casing joints',
      tags: ['borewell', 'ms'] as const,
      sizes: [
        { size: '3.15 mm (10 SWG)', classOrThickness: '5 kg Box', rate: 680, unit: 'per piece' as const },
        { size: '4.00 mm (8 SWG)', classOrThickness: '5 kg Box', rate: 720, unit: 'per piece' as const },
      ],
    },
    {
      name: 'Column & Casing Support Pipes',
      slug: 'column-casing-support-pipes',
      categoryId: pvcPipesId,
      imageRel: 'products/column-support-pipes.jpg',
      alt: 'Column & Casing Support Pipes',
      shortSpec: 'High-tensile rigid uPVC borewell column pipe | 3m length',
      tags: ['borewell', 'pvc', 'plumbing'] as const,
      sizes: [
        { size: '32 mm (1.25 inch)', classOrThickness: 'Medium Duty · 3m', rate: 490, unit: 'per length' as const },
        { size: '40 mm (1.5 inch)', classOrThickness: 'Heavy Duty · 3m', rate: 690, unit: 'per length' as const },
        { size: '50 mm (2 inch)', classOrThickness: 'Heavy Duty · 3m', rate: 980, unit: 'per length' as const },
      ],
    },
    {
      name: 'Starters & Electric Controls',
      slug: 'starters-electric-controls',
      categoryId: hardwareEssentialsId,
      imageRel: 'products/pump-starter-panel.jpg',
      alt: 'Starters & Electric Controls Panel',
      shortSpec: 'Digital single & three-phase submersible pump starter panel',
      tags: ['borewell', 'plumbing'] as const,
      sizes: [
        { size: '1 HP – 2 HP', classOrThickness: 'Single Phase Digital', rate: 2650, unit: 'per piece' as const },
        { size: '3 HP – 5 HP', classOrThickness: 'Three Phase DOL/Star', rate: 4200, unit: 'per piece' as const },
      ],
    },
  ]

  for (const item of items) {
    if (!item.categoryId) {
      console.warn(`Skipping ${item.slug}: category not found`)
      continue
    }
    const existing = await payload.find({
      collection: 'products',
      where: { slug: { equals: item.slug } },
      limit: 1,
      depth: 0,
      overrideAccess: true,
    })

    const mediaId = await ensureMedia(payload, item.imageRel, item.alt)

    if (existing.docs[0]) {
      await payload.update({
        collection: 'products',
        id: existing.docs[0].id,
        data: {
          shortSpec: item.shortSpec,
          images: [mediaId],
        },
        overrideAccess: true,
      })
      console.log(`Updated existing product: ${item.name}`)
    } else {
      await payload.create({
        collection: 'products',
        data: {
          name: item.name,
          slug: item.slug,
          category: item.categoryId,
          shortSpec: item.shortSpec,
          tags: [...item.tags],
          sizes: item.sizes,
          images: [mediaId],
          inStock: true,
          featured: true,
          callForRate: false,
          _status: 'published',
        },
        overrideAccess: true,
      })
      console.log(`Created product: ${item.name}`)
    }
  }

  console.log('Done seeding ssebillsoft.in products.')
  process.exit(0)
}

run().catch((err) => {
  console.error(err)
  process.exit(1)
})
