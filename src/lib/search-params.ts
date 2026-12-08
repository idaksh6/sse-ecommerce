import type { ProductQueryOptions, ProductSort } from './catalogue'

export type RawSearchParams = Record<string, string | string[] | undefined>

const firstString = (v: string | string[] | undefined): string | undefined =>
  Array.isArray(v) ? v[0] : v

const VALID_SORTS: ProductSort[] = ['newest', 'name', 'featured']

export function parseProductFilterParams(raw: RawSearchParams): {
  query: ProductQueryOptions
  values: { q?: string; brand?: string; size?: string; inStock?: string; sort?: string }
} {
  const q = firstString(raw.q)?.trim().slice(0, 100) || undefined
  const brand = firstString(raw.brand)?.trim().slice(0, 100) || undefined
  const size = firstString(raw.size)?.trim().slice(0, 60) || undefined
  const inStockRaw = firstString(raw.inStock)?.trim()
  const sortRaw = firstString(raw.sort)?.trim()
  const pageNum = Number(firstString(raw.page))

  const inStock = inStockRaw === 'true' ? true : inStockRaw === 'false' ? false : undefined
  const sort = VALID_SORTS.includes(sortRaw as ProductSort) ? (sortRaw as ProductSort) : 'newest'
  const page = Number.isFinite(pageNum) && pageNum >= 1 ? Math.min(1000, Math.floor(pageNum)) : 1

  return {
    query: {
      search: q,
      brandSlug: brand,
      size,
      inStock,
      sort,
      page,
    },
    values: {
      q,
      brand,
      size,
      inStock: inStockRaw === 'true' || inStockRaw === 'false' ? inStockRaw : undefined,
      sort,
    },
  }
}
