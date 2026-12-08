import ExcelJS from 'exceljs'
import fs from 'fs'
import path from 'path'
import type { Payload } from 'payload'

import { toSlug } from './slug'

const VALID_UNITS = ['per piece', 'per metre', 'per kg', 'per length'] as const
type ProductUnit = (typeof VALID_UNITS)[number]

const VALID_TAGS = ['borewell', 'collar', 'pvc', 'gi', 'ms', 'plumbing', 'fittings'] as const
type ProductTag = (typeof VALID_TAGS)[number]

export type SkippedRow = {
  rowNumber: number
  name: string
  reason: string
}

export type ImportReport = {
  dryRun: boolean
  totalRows: number
  added: number
  updated: number
  skipped: SkippedRow[]
  categoriesCreated: string[]
  brandsCreated: string[]
  imagesUploaded: string[]
  missingImages: string[]
}

type ParsedSize = {
  size: string
  classOrThickness?: string
  rate?: number
  unit: ProductUnit
}

type GroupedProduct = {
  slug: string
  name: string
  category?: string
  brand?: string
  spec?: string
  callForRate: boolean
  inStock: boolean
  featured: boolean
  tags: ProductTag[]
  imageFilenames: string[]
  sizes: ParsedSize[]
  hasCallForRateValue: boolean
  hasInStockValue: boolean
  hasFeaturedValue: boolean
}

function cellToString(val: ExcelJS.CellValue): string {
  if (val == null) return ''
  if (typeof val === 'string') return val.trim()
  if (typeof val === 'number' || typeof val === 'boolean') return String(val).trim()
  if (val instanceof Date) return val.toISOString()
  if (typeof val === 'object') {
    if ('richText' in val && Array.isArray(val.richText)) {
      return val.richText.map((part) => part.text ?? '').join('').trim()
    }
    if ('result' in val && val.result !== undefined) {
      return cellToString(val.result as ExcelJS.CellValue)
    }
    if ('text' in val && typeof val.text === 'string') {
      return val.text.trim()
    }
  }
  return String(val).trim()
}

function parseBool(raw: string): boolean | null {
  const v = raw.trim().toLowerCase()
  if (!v) return null
  if (['yes', 'y', 'true', '1'].includes(v)) return true
  if (['no', 'n', 'false', '0'].includes(v)) return false
  return null
}

function isInvalidBoolInput(raw: string): boolean {
  const v = raw.trim().toLowerCase()
  return Boolean(v) && parseBool(v) === null
}

function mimeTypeFromFilename(filename: string): string | null {
  const ext = path.extname(filename).toLowerCase()
  if (ext === '.jpg' || ext === '.jpeg') return 'image/jpeg'
  if (ext === '.png') return 'image/png'
  if (ext === '.webp') return 'image/webp'
  if (ext === '.gif') return 'image/gif'
  return null
}

async function readWorksheet(filePath: string): Promise<ExcelJS.Worksheet> {
  const workbook = new ExcelJS.Workbook()
  const ext = path.extname(filePath).toLowerCase()
  if (ext === '.csv') {
    await workbook.csv.readFile(filePath)
  } else if (ext === '.xlsx') {
    await workbook.xlsx.readFile(filePath)
  } else {
    throw new Error(`Unsupported file extension "${ext}". Use .xlsx or .csv.`)
  }

  const sheet = workbook.getWorksheet('Products') ?? workbook.worksheets[0]
  if (!sheet) {
    throw new Error('No worksheet found in the import file.')
  }
  return sheet
}

const HEADER_ALIASES: Record<string, string> = {
  name: 'name',
  product: 'name',
  productname: 'name',
  category: 'category',
  brand: 'brand',
  spec: 'spec',
  shortspec: 'spec',
  size: 'size',
  classorthickness: 'classOrThickness',
  class: 'classOrThickness',
  thickness: 'classOrThickness',
  rate: 'rate',
  price: 'rate',
  unit: 'unit',
  callforrate: 'callForRate',
  instock: 'inStock',
  featured: 'featured',
  tags: 'tags',
  images: 'images',
  image: 'images',
}

function normalizeHeader(raw: string): string {
  const key = raw.toLowerCase().replace(/[^a-z0-9]/g, '')
  return HEADER_ALIASES[key] ?? raw.trim()
}

async function ensureCategoryId(
  payload: Payload,
  name: string,
  cache: Map<string, number>,
  report: ImportReport,
): Promise<number | null> {
  const slug = toSlug(name)
  if (!slug) return null
  if (cache.has(slug)) return cache.get(slug)!

  const found = await payload.find({
    collection: 'categories',
    where: { slug: { equals: slug } },
    limit: 1,
    depth: 0,
    overrideAccess: true,
  })
  if (found.docs[0]) {
    cache.set(slug, found.docs[0].id)
    return found.docs[0].id
  }

  if (report.dryRun) {
    if (!report.categoriesCreated.includes(name)) report.categoriesCreated.push(name)
    return -1
  }

  const created = await payload.create({
    collection: 'categories',
    data: { name, slug },
    overrideAccess: true,
  })
  cache.set(slug, created.id)
  report.categoriesCreated.push(name)
  return created.id
}

async function ensureBrandId(
  payload: Payload,
  name: string,
  cache: Map<string, number>,
  report: ImportReport,
): Promise<number | null> {
  const slug = toSlug(name)
  if (!slug) return null
  if (cache.has(slug)) return cache.get(slug)!

  const found = await payload.find({
    collection: 'brands',
    where: { slug: { equals: slug } },
    limit: 1,
    depth: 0,
    overrideAccess: true,
  })
  if (found.docs[0]) {
    cache.set(slug, found.docs[0].id)
    return found.docs[0].id
  }

  if (report.dryRun) {
    if (!report.brandsCreated.includes(name)) report.brandsCreated.push(name)
    return -1
  }

  const created = await payload.create({
    collection: 'brands',
    data: { name, slug, showInAuthorizedBrands: true },
    overrideAccess: true,
  })
  cache.set(slug, created.id)
  report.brandsCreated.push(name)
  return created.id
}

async function ensureMediaId(
  payload: Payload,
  filename: string,
  productName: string,
  imagesDir: string,
  cache: Map<string, number>,
  report: ImportReport,
): Promise<number | null> {
  const safeName = path.basename(filename)
  if (!safeName || safeName !== filename.trim()) {
    if (!report.missingImages.includes(filename)) report.missingImages.push(filename)
    return null
  }

  const altKey = `${productName} - ${safeName}`
  if (cache.has(safeName)) return cache.get(safeName)!

  const existing = await payload.find({
    collection: 'media',
    where: {
      or: [{ filename: { equals: safeName } }, { alt: { equals: altKey } }],
    },
    limit: 1,
    depth: 0,
    overrideAccess: true,
  })
  if (existing.docs[0]) {
    cache.set(safeName, existing.docs[0].id)
    return existing.docs[0].id
  }

  const fullPath = path.resolve(imagesDir, safeName)
  if (!fs.existsSync(fullPath)) {
    if (!report.missingImages.includes(safeName)) report.missingImages.push(safeName)
    return null
  }

  const mime = mimeTypeFromFilename(safeName)
  if (!mime) {
    if (!report.missingImages.includes(`${safeName} (unsupported format)`)) {
      report.missingImages.push(`${safeName} (unsupported format)`)
    }
    return null
  }

  if (report.dryRun) {
    if (!report.imagesUploaded.includes(safeName)) report.imagesUploaded.push(safeName)
    return -1
  }

  const buffer = fs.readFileSync(fullPath)
  const created = await payload.create({
    collection: 'media',
    data: { alt: altKey },
    file: {
      data: buffer,
      mimetype: mime,
      name: safeName,
      size: buffer.length,
    },
    overrideAccess: true,
  })
  cache.set(safeName, created.id)
  report.imagesUploaded.push(safeName)
  return created.id
}

export async function runProductImport(options: {
  payload: Payload
  filePath: string
  imagesDir?: string
  dryRun?: boolean
}): Promise<ImportReport> {
  const { payload, filePath } = options
  const imagesDir = options.imagesDir ?? path.resolve(process.cwd(), 'import/images')
  const dryRun = Boolean(options.dryRun)

  if (!fs.existsSync(filePath)) {
    throw new Error(`Import file not found: ${filePath}`)
  }

  const sheet = await readWorksheet(filePath)
  const headerRow = sheet.getRow(1)
  const colIndexByField = new Map<string, number>()

  headerRow.eachCell((cell, colNumber) => {
    const normalized = normalizeHeader(cellToString(cell.value))
    if (normalized) colIndexByField.set(normalized, colNumber)
  })

  const getField = (row: ExcelJS.Row, field: string): string => {
    const col = colIndexByField.get(field)
    return col ? cellToString(row.getCell(col).value) : ''
  }

  const report: ImportReport = {
    dryRun,
    totalRows: 0,
    added: 0,
    updated: 0,
    skipped: [],
    categoriesCreated: [],
    brandsCreated: [],
    imagesUploaded: [],
    missingImages: [],
  }

  const groups = new Map<string, GroupedProduct>()

  for (let rowNum = 2; rowNum <= sheet.rowCount; rowNum++) {
    const row = sheet.getRow(rowNum)
    const name = getField(row, 'name')
    const category = getField(row, 'category')
    const brand = getField(row, 'brand')
    const spec = getField(row, 'spec')
    const size = getField(row, 'size')
    const classOrThickness = getField(row, 'classOrThickness')
    const rateRaw = getField(row, 'rate')
    const unitRaw = getField(row, 'unit')
    const callRaw = getField(row, 'callForRate')
    const inStockRaw = getField(row, 'inStock')
    const featuredRaw = getField(row, 'featured')
    const tagsRaw = getField(row, 'tags')
    const imagesRaw = getField(row, 'images')

    // Ignore completely blank trailing rows
    if (
      !name &&
      !category &&
      !brand &&
      !spec &&
      !size &&
      !classOrThickness &&
      !rateRaw &&
      !unitRaw &&
      !callRaw &&
      !tagsRaw &&
      !imagesRaw
    ) {
      continue
    }

    report.totalRows++

    if (!name) {
      report.skipped.push({ rowNumber: rowNum, name: '(blank)', reason: 'Missing product name.' })
      continue
    }
    const slug = toSlug(name)
    if (!slug) {
      report.skipped.push({ rowNumber: rowNum, name, reason: 'Product name produces an empty slug.' })
      continue
    }
    if (!size) {
      report.skipped.push({ rowNumber: rowNum, name, reason: 'Missing size.' })
      continue
    }

    const unit = VALID_UNITS.find((u) => u === unitRaw.toLowerCase())
    if (!unit) {
      report.skipped.push({
        rowNumber: rowNum,
        name,
        reason: `Invalid unit "${unitRaw || '(blank)'}". Allowed: ${VALID_UNITS.join(', ')}.`,
      })
      continue
    }

    if (isInvalidBoolInput(callRaw)) {
      report.skipped.push({ rowNumber: rowNum, name, reason: `Invalid callForRate "${callRaw}" (use yes/no).` })
      continue
    }
    if (isInvalidBoolInput(inStockRaw)) {
      report.skipped.push({ rowNumber: rowNum, name, reason: `Invalid inStock "${inStockRaw}" (use yes/no).` })
      continue
    }
    if (isInvalidBoolInput(featuredRaw)) {
      report.skipped.push({ rowNumber: rowNum, name, reason: `Invalid featured "${featuredRaw}" (use yes/no).` })
      continue
    }

    const existingGroup = groups.get(slug)
    const rowCallForRate = parseBool(callRaw)
    const effectiveCallForRate = rowCallForRate ?? existingGroup?.callForRate ?? false

    let parsedRate: number | undefined
    if (rateRaw !== '') {
      const n = Number(rateRaw)
      if (!Number.isFinite(n) || n < 0) {
        report.skipped.push({
          rowNumber: rowNum,
          name,
          reason: `Invalid rate "${rateRaw}". Must be a number >= 0.`,
        })
        continue
      }
      parsedRate = n
    } else if (!effectiveCallForRate) {
      report.skipped.push({
        rowNumber: rowNum,
        name,
        reason: 'Missing rate (required unless callForRate is yes).',
      })
      continue
    }

    const parsedTags: ProductTag[] = []
    let badTag: string | null = null
    if (tagsRaw) {
      for (const part of tagsRaw.split(',')) {
        const clean = part.trim().toLowerCase()
        if (!clean) continue
        if (!VALID_TAGS.includes(clean as ProductTag)) {
          badTag = part.trim()
          break
        }
        if (!parsedTags.includes(clean as ProductTag)) parsedTags.push(clean as ProductTag)
      }
    }
    if (badTag) {
      report.skipped.push({
        rowNumber: rowNum,
        name,
        reason: `Unknown tag "${badTag}". Allowed: ${VALID_TAGS.join(', ')}.`,
      })
      continue
    }

    const rowImages = imagesRaw
      ? imagesRaw
          .split(',')
          .map((s) => s.trim())
          .filter(Boolean)
      : []

    if (!existingGroup) {
      groups.set(slug, {
        slug,
        name,
        category: category || undefined,
        brand: brand || undefined,
        spec: spec || undefined,
        callForRate: rowCallForRate ?? false,
        inStock: parseBool(inStockRaw) ?? true,
        featured: parseBool(featuredRaw) ?? false,
        tags: parsedTags,
        imageFilenames: rowImages,
        sizes: [
          {
            size,
            classOrThickness: classOrThickness || undefined,
            rate: parsedRate,
            unit,
          },
        ],
        hasCallForRateValue: rowCallForRate !== null,
        hasInStockValue: parseBool(inStockRaw) !== null,
        hasFeaturedValue: parseBool(featuredRaw) !== null,
      })
    } else {
      if (!existingGroup.category && category) existingGroup.category = category
      if (!existingGroup.brand && brand) existingGroup.brand = brand
      if (!existingGroup.spec && spec) existingGroup.spec = spec
      if (!existingGroup.hasCallForRateValue && rowCallForRate !== null) {
        existingGroup.callForRate = rowCallForRate
        existingGroup.hasCallForRateValue = true
      }
      if (!existingGroup.hasInStockValue && parseBool(inStockRaw) !== null) {
        existingGroup.inStock = parseBool(inStockRaw)!
        existingGroup.hasInStockValue = true
      }
      if (!existingGroup.hasFeaturedValue && parseBool(featuredRaw) !== null) {
        existingGroup.featured = parseBool(featuredRaw)!
        existingGroup.hasFeaturedValue = true
      }
      for (const tag of parsedTags) {
        if (!existingGroup.tags.includes(tag)) existingGroup.tags.push(tag)
      }
      for (const img of rowImages) {
        if (!existingGroup.imageFilenames.includes(img)) existingGroup.imageFilenames.push(img)
      }
      existingGroup.sizes.push({
        size,
        classOrThickness: classOrThickness || undefined,
        rate: parsedRate,
        unit,
      })
    }
  }

  const categoryCache = new Map<string, number>()
  const brandCache = new Map<string, number>()
  const mediaCache = new Map<string, number>()

  for (const group of groups.values()) {
    if (!group.category) {
      report.skipped.push({
        rowNumber: 0,
        name: group.name,
        reason: 'Product has no category on any of its rows.',
      })
      continue
    }

    const categoryId = await ensureCategoryId(payload, group.category, categoryCache, report)
    if (categoryId == null) {
      report.skipped.push({
        rowNumber: 0,
        name: group.name,
        reason: `Category "${group.category}" produced an invalid slug.`,
      })
      continue
    }

    const brandId = group.brand
      ? await ensureBrandId(payload, group.brand, brandCache, report)
      : null

    const imageIds: number[] = []
    for (const filename of group.imageFilenames) {
      const id = await ensureMediaId(payload, filename, group.name, imagesDir, mediaCache, report)
      if (id !== null && id > 0) imageIds.push(id)
    }

    const existing = await payload.find({
      collection: 'products',
      where: { slug: { equals: group.slug } },
      limit: 1,
      depth: 0,
      overrideAccess: true,
    })

    if (dryRun) {
      if (existing.docs[0]) report.updated++
      else report.added++
      continue
    }

    const productData = {
      name: group.name,
      slug: group.slug,
      category: categoryId,
      brand: brandId ?? undefined,
      images: imageIds.length > 0 ? imageIds : undefined,
      shortSpec: group.spec,
      callForRate: group.callForRate,
      inStock: group.inStock,
      featured: group.featured,
      tags: group.tags,
      sizes: group.sizes,
      _status: 'published' as const,
    }

    if (existing.docs[0]) {
      await payload.update({
        collection: 'products',
        id: existing.docs[0].id,
        data: productData,
        overrideAccess: true,
      })
      report.updated++
    } else {
      await payload.create({
        collection: 'products',
        data: productData,
        overrideAccess: true,
      })
      report.added++
    }
  }

  return report
}
