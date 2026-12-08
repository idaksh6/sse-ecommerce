import path from 'path'
import { getPayload } from 'payload'

import config from '../src/payload.config'
import { runProductImport } from '../src/lib/product-import'

function parseArgs(argv: string[]) {
  let fileArg: string | null = null
  let imagesDir: string | undefined
  let dryRun = false

  for (let i = 0; i < argv.length; i++) {
    const arg = argv[i]
    if (arg === '--dry-run') {
      dryRun = true
    } else if (arg.startsWith('--images-dir=')) {
      imagesDir = arg.slice('--images-dir='.length)
    } else if (arg === '--images-dir' && argv[i + 1]) {
      imagesDir = argv[++i]
    } else if (!arg.startsWith('-') && !fileArg) {
      fileArg = arg
    }
  }

  return { fileArg, imagesDir, dryRun }
}

const main = async () => {
  const { fileArg, imagesDir, dryRun } = parseArgs(process.argv.slice(2))
  if (!fileArg) {
    console.error('Usage: npm run import -- <path/to/file.xlsx|csv> [--dry-run] [--images-dir=<dir>]')
    process.exit(1)
  }

  const filePath = path.resolve(process.cwd(), fileArg)
  const resolvedImagesDir = imagesDir ? path.resolve(process.cwd(), imagesDir) : undefined

  const payload = await getPayload({ config })
  const report = await runProductImport({
    payload,
    filePath,
    imagesDir: resolvedImagesDir,
    dryRun,
  })

  console.log(`\n=== SSE Product Import Report (${report.dryRun ? 'DRY RUN' : 'LIVE'}) ===`)
  console.log(`Rows read:          ${report.totalRows}`)
  console.log(`Products added:     ${report.added}`)
  console.log(`Products updated:   ${report.updated}`)
  console.log(`Rows skipped:       ${report.skipped.length}`)
  console.log(`Categories created: ${report.categoriesCreated.join(', ') || 'none'}`)
  console.log(`Brands created:     ${report.brandsCreated.join(', ') || 'none'}`)
  console.log(`Images uploaded:    ${report.imagesUploaded.join(', ') || 'none'}`)
  if (report.missingImages.length > 0) {
    console.log(`Missing images:     ${report.missingImages.join(', ')}`)
  }
  if (report.skipped.length > 0) {
    console.log('\nSkipped details:')
    for (const s of report.skipped) {
      console.log(`  - Row ${s.rowNumber} (${s.name}): ${s.reason}`)
    }
  }

  process.exit(0)
}

main().catch((err) => {
  console.error('Import failed:', err instanceof Error ? err.message : err)
  process.exit(1)
})
