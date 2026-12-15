import type { CollectionAfterChangeHook, CollectionAfterDeleteHook } from 'payload'

function getActorLabel(user: { email?: string | null; collection?: string } | null | undefined): string {
  if (!user) return 'Guest / System'
  const email = user.email || 'Unknown'
  return user.collection === 'customers' ? `Customer: ${email}` : email
}

function getDocSummary(doc: Record<string, unknown>, label: string): string {
  const title =
    (typeof doc.referenceCode === 'string' && doc.referenceCode) ||
    (typeof doc.name === 'string' && doc.name) ||
    (typeof doc.email === 'string' && doc.email) ||
    String(doc.id ?? '')
  return `${label}: ${title}`
}

/** Creates non-blocking afterChange & afterDelete hooks that record entries in `activity-logs`. */
export function createActivityHooks(collectionLabel: string): {
  afterChange: CollectionAfterChangeHook[]
  afterDelete: CollectionAfterDeleteHook[]
} {
  const afterChange: CollectionAfterChangeHook = async ({ doc, operation, req }) => {
    try {
      await req.payload.create({
        collection: 'activity-logs',
        data: {
          action: operation === 'create' ? 'create' : 'update',
          collectionName: collectionLabel,
          documentId: String(doc.id ?? ''),
          summary: getDocSummary(doc as Record<string, unknown>, collectionLabel),
          actor: getActorLabel(req.user as { email?: string | null; collection?: string } | null),
        },
        overrideAccess: true,
      })
    } catch (err) {
      console.error('[activity-log] Failed to log change:', err)
    }
    return doc
  }

  const afterDelete: CollectionAfterDeleteHook = async ({ doc, req }) => {
    try {
      await req.payload.create({
        collection: 'activity-logs',
        data: {
          action: 'delete',
          collectionName: collectionLabel,
          documentId: String(doc.id ?? ''),
          summary: getDocSummary(doc as Record<string, unknown>, collectionLabel),
          actor: getActorLabel(req.user as { email?: string | null; collection?: string } | null),
        },
        overrideAccess: true,
      })
    } catch (err) {
      console.error('[activity-log] Failed to log delete:', err)
    }
    return doc
  }

  return {
    afterChange: [afterChange],
    afterDelete: [afterDelete],
  }
}
