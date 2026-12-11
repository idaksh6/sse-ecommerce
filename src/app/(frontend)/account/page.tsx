import { headers } from 'next/headers'
import Link from 'next/link'
import { redirect } from 'next/navigation'
import { getPayload } from 'payload'

import config from '@/payload.config'

const STATUS_LABELS: Record<string, string> = {
  new: 'New',
  called: 'Called',
  quoted: 'Quoted',
  won: 'Won',
  lost: 'Lost',
}

export default async function AccountPage() {
  const payload = await getPayload({ config })
  const { user } = await payload.auth({ headers: await headers() })

  if (!user || user.collection !== 'customers') {
    redirect('/login')
  }

  const enquiries = await payload.find({
    collection: 'enquiries',
    where: {
      customer: {
        equals: user.id,
      },
    },
    sort: '-createdAt',
    limit: 25,
    depth: 0,
  })

  return (
    <main className="mx-auto max-w-3xl px-4 py-12">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-neutral-200 pb-6">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">My Account</h1>
          <p className="mt-1 text-sm text-neutral-600">
            {user.name} ({user.email})
          </p>
        </div>
        <div className="flex items-center gap-3">
          <Link
            href="/inquiry"
            className="rounded-md bg-neutral-900 px-4 py-2 text-sm font-medium text-white hover:bg-neutral-800"
          >
            New Enquiry
          </Link>
        </div>
      </div>

      <section className="mt-8">
        <h2 className="text-lg font-semibold">My Enquiries</h2>
        {enquiries.docs.length === 0 ? (
          <p className="mt-3 text-sm text-neutral-600">
            You have not submitted any enquiries while signed in yet.
          </p>
        ) : (
          <div className="mt-4 space-y-3">
            {enquiries.docs.map((enq) => (
              <div
                key={enq.id}
                className="flex flex-wrap items-center justify-between gap-4 rounded-lg border border-neutral-200 p-4"
              >
                <div>
                  <p className="font-mono text-sm font-semibold">{enq.referenceCode}</p>
                  <p className="mt-1 text-xs text-neutral-500">
                    {new Date(enq.createdAt).toLocaleDateString()} &middot; {enq.items?.length ?? 0}{' '}
                    item(s)
                  </p>
                </div>
                <span className="rounded-full bg-neutral-100 px-3 py-1 text-xs font-medium text-neutral-800">
                  {STATUS_LABELS[enq.status] ?? enq.status}
                </span>
              </div>
            ))}
          </div>
        )}
      </section>
    </main>
  )
}
