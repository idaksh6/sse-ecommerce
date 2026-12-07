import { getPayload } from 'payload'
import config from '../src/payload.config'

const ok = (label: string, pass: boolean) => {
  console.log(`${pass ? 'PASS' : 'FAIL'}  ${label}`)
  if (!pass) process.exitCode = 1
}

const run = async () => {
  const payload = await getPayload({ config })
  const users = await payload.find({ collection: 'users', overrideAccess: true, limit: 1 })
  const admin = users.docs[0]
  if (!admin) throw new Error('No admin user found in DB')

  const previous = await payload.findGlobal({ slug: 'site-settings', overrideAccess: true })

  try {
    // Public cannot read or update site-settings
    let publicReadBlocked = false
    try {
      await payload.findGlobal({ slug: 'site-settings', overrideAccess: false })
    } catch {
      publicReadBlocked = true
    }
    ok('logged-out user cannot read site-settings', publicReadBlocked)

    let publicUpdateBlocked = false
    try {
      await payload.updateGlobal({
        slug: 'site-settings',
        data: { topStripMessage: 'hacked' },
        overrideAccess: false,
      })
    } catch {
      publicUpdateBlocked = true
    }
    ok('logged-out user cannot update site-settings', publicUpdateBlocked)

    // Invalid email is rejected
    let invalidEmailBlocked = false
    try {
      await payload.updateGlobal({
        slug: 'site-settings',
        data: { enquiryEmail: 'not-an-email' },
        overrideAccess: false,
        user: admin,
      })
    } catch {
      invalidEmailBlocked = true
    }
    ok('invalid enquiryEmail is rejected', invalidEmailBlocked)

    // Invalid map link is rejected
    let invalidMapBlocked = false
    try {
      await payload.updateGlobal({
        slug: 'site-settings',
        data: {
          yards: [
            {
              name: 'Test Yard',
              address: 'KR Nagar, Mysore',
              phone: '9449775846',
              mapLink: 'not-a-url',
            },
          ],
        },
        overrideAccess: false,
        user: admin,
      })
    } catch {
      invalidMapBlocked = true
    }
    ok('invalid yard mapLink is rejected', invalidMapBlocked)

    // Signed-in Admin can update and read valid Site Settings
    const saved = await payload.updateGlobal({
      slug: 'site-settings',
      data: {
        companyName: 'Sri Siddalingeshwara Enterprises',
        gstNumber: '29ABCDE1234F1Z5',
        topStripMessage: 'Direct Yard Supply — Borewell, MS/GI Collars & PVC Pipes',
        enquiryEmail: 'enquiries@ssehardware.example.com',
        yards: [
          {
            name: 'KR Nagar Yard',
            address: 'Main Road, KR Nagar, Mysore',
            phone: '+91 9449775846',
            whatsapp: '919449775846',
            timings: 'Mon–Sat 9:00 AM – 7:00 PM',
            mapLink: 'https://maps.google.com/?q=KR+Nagar+Mysore',
          },
        ],
      },
      overrideAccess: false,
      user: admin,
    })

    const fetched = await payload.findGlobal({
      slug: 'site-settings',
      overrideAccess: false,
      user: admin,
    })

    ok(
      'admin can save and read site-settings with yards',
      saved.enquiryEmail === 'enquiries@ssehardware.example.com' &&
        fetched.yards?.length === 1 &&
        fetched.yards[0].name === 'KR Nagar Yard',
    )
  } finally {
    await payload.updateGlobal({
      slug: 'site-settings',
      data: {
        companyName: previous.companyName ?? 'Sri Siddalingeshwara Enterprises',
        gstNumber: previous.gstNumber ?? null,
        topStripMessage: previous.topStripMessage ?? null,
        enquiryEmail: previous.enquiryEmail ?? null,
        yards: (previous.yards ?? []).map(({ name, address, phone, whatsapp, timings, mapLink }) => ({
          name,
          address,
          phone,
          whatsapp,
          timings,
          mapLink,
        })),
      },
      overrideAccess: true,
    })
    console.log('cleanup: site-settings restored to previous state')
  }

  process.exit(process.exitCode ?? 0)
}

run().catch((e) => {
  console.error(e)
  process.exit(1)
})
