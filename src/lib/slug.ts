import type { FieldHook } from 'payload'

/** Converts a label into a URL-safe lowercase kebab-case slug. */
export const toSlug = (value: string): string =>
  value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')

/** Auto-generates or normalizes a slug field from a sibling text field. */
export const slugBeforeValidate =
  (sourceField = 'name'): FieldHook =>
  ({ data, siblingData, value }) => {
    if (typeof value === 'string' && value.trim()) {
      return toSlug(value)
    }
    const raw = siblingData?.[sourceField] ?? data?.[sourceField]
    return typeof raw === 'string' ? toSlug(raw) : value
  }
