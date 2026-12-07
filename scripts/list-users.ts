import { getPayload } from 'payload'
import config from '../src/payload.config'

const run = async () => {
  const payload = await getPayload({ config })
  const r = await payload.find({ collection: 'users', overrideAccess: true, limit: 50 })
  for (const u of r.docs) {
    console.log(`id=${u.id} testAccount=${String(u.email).endsWith('@example.test')} created=${u.createdAt}`)
  }
  console.log(`total: ${r.totalDocs}`)
  process.exit(0)
}

run().catch((e) => {
  console.error(e)
  process.exit(1)
})
