import { headers } from 'next/headers'
import { getPayload } from 'payload'

import config from '@/payload.config'

/** Id of the signed-in website customer, or null for guests and CMS staff. */
export async function getCurrentCustomerId(): Promise<number | null> {
  const payload = await getPayload({ config })
  const { user } = await payload.auth({ headers: await headers() })
  return user?.collection === 'customers' ? user.id : null
}
