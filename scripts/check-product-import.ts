import ExcelJS from 'exceljs'
import fs from 'fs'
import os from 'os'
import path from 'path'
import { getPayload } from 'payload'
import sharp from 'sharp'

import config from '../src/payload.config'
import { runProductImport } from '../src/lib/product-import'
import { toSlug } from '../src/lib/slug'

const ok = (label: string, pass: boolean) => {
  console.log(`${pass ? 'PASS' : 'FAIL'}  ${label}`)
  if (!pass) process.exitCode = 1
}

const run = async () => {
  const payload = await getPayload({ config })
  const suffix = Date.now()
  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), `sse-import-${suffix}-`))
  const imgDir = path.join(tmpDir, 'images')
  fs.mkdirSync(imgDir, { recursive: true })

  const imgFilename = `imp-pipe-${suffix}.png`
  const imgBuf = await sharp({
    create: { width: 400, height: 300, channels: 3, background: { r: 107, g: 46, b: 142 } },
  })
    .png()
    .toBuffer()
  fs.writeFileSync(path.join(imgDir, imgFilename), imgBuf)

  const catName = `ImpCat ${suffix}`
  const brandName = `ImpBrand ${suffix}`
  const prod1Name = `Imp Casing ${suffix}`
  const prod2Name = `Imp Collar ${suffix}`
  const bad1Name = `Imp BadRate ${suffix}`
  const bad2Name = `Imp BadUnit ${suffix}`

  const xlsxPath = path.join(tmpDir, 'sample.xlsx')
  const wb = new ExcelJS.Workbook()
  const sheet = wb.addWorksheet('Products')
  sheet.addRow([
    'name',
    'category',
    'brand',
    'spec',
    'size',
    'classOrThickness',
    'rate',
    'unit',
    'callForRate',
    'inStock',
    'featured',
    'tags',
    'images',
  ])
  sheet.addRows([
    [prod1Name, catName, brandName, 'Heavy casing', '5 inch', '4.5 mm', 720, 'per metre', 'no', 'yes', 'yes', 'borewell, ms', imgFilename],
    [prod1Name, '', '', '', '6 inch', '5.0 mm', 940, 'per metre', 'no', 'yes', 'yes', 'borewell, ms', ''],
    [prod2Name, catName, brandName, 'GI collar', '6 inch', 'Heavy', null, 'per piece', 'yes', 'yes', 'no', 'collar, gi', imgFilename],
    [bad1Name, catName, brandName, 'Missing rate', '4 inch', 'Std', null, 'per piece', 'no', 'yes', 'no', 'pvc', ''],
    [bad2Name, catName, brandName, 'Bad unit', '4 inch', 'Std', 300, 'per box', 'no', 'yes', 'no', 'pvc', ''],
  ])
  await wb.xlsx.writeFile(xlsxPath)

  const csvPath = path.join(tmpDir, 'sample.csv')
  fs.writeFileSync(
    csvPath,
    [
      'name,category,brand,spec,size,classOrThickness,rate,unit,callForRate,inStock,featured,tags,images',
      `${prod1Name},${catName},${brandName},Heavy casing updated,5 inch,4.5 mm,750,per metre,no,yes,yes,"borewell, ms",${imgFilename}`,
      `${prod1Name},,,,6 inch,5.0 mm,980,per metre,no,yes,yes,,`,
    ].join('\n'),
  )

  try {
    // 1. Dry run
    const dry = await runProductImport({
      payload,
      filePath: xlsxPath,
      imagesDir: imgDir,
      dryRun: true,
    })
    const afterDry = await payload.find({
      collection: 'products',
      where: { slug: { in: [toSlug(prod1Name), toSlug(prod2Name)] } },
      overrideAccess: true,
    })
    ok(
      'dry-run reports 2 adds, 2 skipped, and writes 0 records',
      dry.dryRun && dry.added === 2 && dry.skipped.length === 2 && afterDry.totalDocs === 0,
    )

    // 2. First live Excel import
    const first = await runProductImport({
      payload,
      filePath: xlsxPath,
      imagesDir: imgDir,
      dryRun: false,
    })
    ok(
      'live xlsx import adds 2 products, creates category/brand/image, and skips 2 bad rows with reasons',
      first.added === 2 &&
        first.updated === 0 &&
        first.skipped.length === 2 &&
        first.skipped.every((s) => s.reason.length > 5) &&
        first.categoriesCreated.includes(catName) &&
        first.brandsCreated.includes(brandName) &&
        first.imagesUploaded.includes(imgFilename),
    )

    // 3. Second live Excel import creates no duplicates (updates existing by slug)
    const second = await runProductImport({
      payload,
      filePath: xlsxPath,
      imagesDir: imgDir,
      dryRun: false,
    })
    const prodDocs = await payload.find({
      collection: 'products',
      where: { slug: { in: [toSlug(prod1Name), toSlug(prod2Name)] } },
      overrideAccess: true,
    })
    ok(
      're-running import updates 2 existing products with 0 duplicates',
      second.added === 0 &&
        second.updated === 2 &&
        second.imagesUploaded.length === 0 &&
        prodDocs.totalDocs === 2,
    )

    // 4. CSV import updates existing product cleanly
    const csvRun = await runProductImport({
      payload,
      filePath: csvPath,
      imagesDir: imgDir,
      dryRun: false,
    })
    const updatedP1 = await payload.find({
      collection: 'products',
      where: { slug: { equals: toSlug(prod1Name) } },
      overrideAccess: true,
    })
    ok(
      'CSV import updates existing product rates and spec',
      csvRun.updated === 1 &&
        updatedP1.docs[0]?.shortSpec === 'Heavy casing updated' &&
        updatedP1.docs[0]?.sizes[0]?.rate === 750,
    )
  } finally {
    const prods = await payload.find({
      collection: 'products',
      where: { slug: { in: [toSlug(prod1Name), toSlug(prod2Name)] } },
      overrideAccess: true,
    })
    for (const p of prods.docs) {
      await payload.delete({ collection: 'products', id: p.id, overrideAccess: true }).catch(() => {})
    }
    const cats = await payload.find({
      collection: 'categories',
      where: { slug: { equals: toSlug(catName) } },
      overrideAccess: true,
    })
    for (const c of cats.docs) {
      await payload.delete({ collection: 'categories', id: c.id, overrideAccess: true }).catch(() => {})
    }
    const brands = await payload.find({
      collection: 'brands',
      where: { slug: { equals: toSlug(brandName) } },
      overrideAccess: true,
    })
    for (const b of brands.docs) {
      await payload.delete({ collection: 'brands', id: b.id, overrideAccess: true }).catch(() => {})
    }
    const media = await payload.find({
      collection: 'media',
      where: { alt: { like: prod1Name } },
      overrideAccess: true,
    })
    for (const m of media.docs) {
      await payload.delete({ collection: 'media', id: m.id, overrideAccess: true }).catch(() => {})
    }
    fs.rmSync(tmpDir, { recursive: true, force: true })
    console.log('cleanup: test import records and temp files deleted')
  }

  process.exit(process.exitCode ?? 0)
}

run().catch((e) => {
  console.error(e)
  process.exit(1)
})
