import fs from 'fs'
import path from 'path'
import { getPayload } from 'payload'
import sharp from 'sharp'
import config from '../src/payload.config'

const ok = (label: string, pass: boolean) => {
  console.log(`${pass ? 'PASS' : 'FAIL'}  ${label}`)
  if (!pass) process.exitCode = 1
}

const run = async () => {
  const payload = await getPayload({ config })
  const buffer = await sharp({
    create: { width: 1800, height: 1200, channels: 3, background: { r: 30, g: 90, b: 140 } },
  })
    .png()
    .toBuffer()

  const file = {
    data: buffer,
    mimetype: 'image/png',
    name: `media-check-${Date.now()}.png`,
    size: buffer.length,
  }

  // Public (logged-out) cannot upload
  let publicBlocked = false
  try {
    await payload.create({
      collection: 'media',
      data: { alt: 'Unauthorized test' },
      file,
      overrideAccess: false,
    })
  } catch {
    publicBlocked = true
  }
  ok('logged-out user cannot upload media', publicBlocked)

  // Missing alt fails validation
  let missingAltBlocked = false
  try {
    await payload.create({
      collection: 'media',
      data: {} as { alt: string },
      file,
      overrideAccess: true,
    })
  } catch {
    missingAltBlocked = true
  }
  ok('missing alt text is rejected', missingAltBlocked)

  // Valid upload creates thumbnail, card, and large files
  const doc = await payload.create({
    collection: 'media',
    data: { alt: 'Test product image' },
    file,
    overrideAccess: true,
  })

  const mediaDir = path.resolve(process.cwd(), 'media')
  const thumb = doc.sizes?.thumbnail?.filename
  const card = doc.sizes?.card?.filename
  const large = doc.sizes?.large?.filename

  ok('thumbnail size generated (400x300)', Boolean(thumb && doc.sizes?.thumbnail?.width === 400 && doc.sizes?.thumbnail?.height === 300 && fs.existsSync(path.join(mediaDir, thumb))))
  ok('card size generated (800x600)', Boolean(card && doc.sizes?.card?.width === 800 && doc.sizes?.card?.height === 600 && fs.existsSync(path.join(mediaDir, card))))
  ok('large size generated (1600w)', Boolean(large && doc.sizes?.large?.width === 1600 && fs.existsSync(path.join(mediaDir, large))))

  // Clean up test record (Payload also deletes the generated files on disk)
  await payload.delete({ collection: 'media', id: doc.id, overrideAccess: true })
  console.log('cleanup: test media deleted')
  process.exit(process.exitCode ?? 0)
}

run().catch((e) => {
  console.error(e)
  process.exit(1)
})
