import { randomBytes } from 'crypto'
import { getPayload } from 'payload'
import config from '../src/payload.config'

const ok = (label: string, pass: boolean) => {
  console.log(`${pass ? 'PASS' : 'FAIL'}  ${label}`)
  if (!pass) process.exitCode = 1
}

const run = async () => {
  const payload = await getPayload({ config })
  const all = await payload.find({ collection: 'users', overrideAccess: true, limit: 50 })
  console.log(`users in DB: ${all.totalDocs}`)

  // Logged-out requests cannot read or create users
  let publicReadBlocked = false
  try {
    await payload.find({ collection: 'users', overrideAccess: false })
  } catch {
    publicReadBlocked = true
  }
  ok('logged-out user cannot read users', publicReadBlocked)

  let publicCreateBlocked = false
  try {
    await payload.create({
      collection: 'users',
      data: { email: `unauth-${Date.now()}@example.test`, password: 'x'.repeat(16) },
      overrideAccess: false,
    })
  } catch {
    publicCreateBlocked = true
  }
  ok('logged-out user cannot create users', publicCreateBlocked)

  // Signed-in Admin can read, create, and delete another Admin
  const existingAdmin = all.docs[0]
  ok('at least one admin exists in DB', Boolean(existingAdmin))

  if (existingAdmin) {
    const email = `admin-check-${Date.now()}@example.test`
    const created = await payload.create({
      collection: 'users',
      data: { email, password: randomBytes(12).toString('hex'), name: 'Auth check' },
      overrideAccess: false,
      user: existingAdmin,
    })
    ok('signed-in admin can create user', Boolean(created.id))

    const seen = await payload.find({ collection: 'users', overrideAccess: false, user: created })
    ok('new admin can read users', seen.totalDocs >= 1)

    await payload.delete({ collection: 'users', id: created.id, overrideAccess: false, user: existingAdmin })
    console.log('cleanup: test admin user deleted')
  }

  process.exit(process.exitCode ?? 0)
}

run().catch((e) => {
  console.error(e)
  process.exit(1)
})
