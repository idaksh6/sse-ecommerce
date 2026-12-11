import { getPayload, type Payload } from 'payload'

import config from '../src/payload.config'

async function ensureParentCategory(
  payload: Payload,
  data: { name: string; slug: string; sortOrder: number },
): Promise<number> {
  const existing = await payload.find({
    collection: 'categories',
    where: { slug: { equals: data.slug } },
    limit: 1,
    depth: 0,
    overrideAccess: true,
  })
  if (existing.docs[0]) return existing.docs[0].id

  const created = await payload.create({
    collection: 'categories',
    data: {
      name: data.name,
      slug: data.slug,
      sortOrder: data.sortOrder,
    },
    overrideAccess: true,
  })
  return created.id
}

async function setParent(payload: Payload, childSlug: string, parentId: number) {
  const res = await payload.find({
    collection: 'categories',
    where: { slug: { equals: childSlug } },
    limit: 1,
    depth: 0,
    overrideAccess: true,
  })
  if (!res.docs[0]) {
    console.warn(`Category not found: ${childSlug}`)
    return
  }
  await payload.update({
    collection: 'categories',
    id: res.docs[0].id,
    data: { parent: parentId },
    overrideAccess: true,
  })
  console.log(`Assigned ${childSlug} -> parent ${parentId}`)
}

async function run() {
  const payload = await getPayload({ config })

  const casingPipesId = await ensureParentCategory(payload, {
    name: 'Casing Pipes',
    slug: 'casing-pipes',
    sortOrder: 1,
  })

  const collarsFittingsId = await ensureParentCategory(payload, {
    name: 'Collars & Fittings',
    slug: 'collars-fittings',
    sortOrder: 2,
  })

  await setParent(payload, 'ms-casing-pipes', casingPipesId)
  await setParent(payload, 'gi-casing-pipes', casingPipesId)
  await setParent(payload, 'ms-gi-collars', collarsFittingsId)
  await setParent(payload, 'pipe-fittings', collarsFittingsId)

  console.log('Done organizing parent categories and subcategories.')
  process.exit(0)
}

run().catch((err) => {
  console.error(err)
  process.exit(1)
})
