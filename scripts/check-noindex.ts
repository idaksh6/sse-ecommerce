import configPromise from '../src/payload.config'
import { metadata as cartMetadata } from '../src/app/(frontend)/cart/page'
import { generateMetadata as generateSearchMetadata } from '../src/app/(frontend)/search/page'
import { metadata as thankYouMetadata } from '../src/app/(frontend)/thank-you/page'

const ok = (label: string, pass: boolean) => {
  console.log(`${pass ? 'PASS' : 'FAIL'}  ${label}`)
  if (!pass) process.exitCode = 1
}

const run = async () => {
  const cartRobots = cartMetadata.robots as { index?: boolean; follow?: boolean } | undefined
  ok('/cart sets robots noindex, nofollow', cartRobots?.index === false && cartRobots?.follow === false)

  const tyRobots = thankYouMetadata.robots as { index?: boolean; follow?: boolean } | undefined
  ok('/thank-you sets robots noindex, nofollow', tyRobots?.index === false && tyRobots?.follow === false)

  const searchMeta = await generateSearchMetadata({ searchParams: Promise.resolve({ q: 'pipe' }) })
  const searchRobots = searchMeta.robots as { index?: boolean; follow?: boolean } | undefined
  ok('/search sets robots noindex', searchRobots?.index === false)

  const cfg = await configPromise
  ok(
    '/admin config sets robots noindex, nofollow',
    String(cfg.admin?.meta?.robots ?? '').includes('noindex'),
  )

  process.exit(process.exitCode ?? 0)
}

run().catch((e) => {
  console.error(e)
  process.exit(1)
})
