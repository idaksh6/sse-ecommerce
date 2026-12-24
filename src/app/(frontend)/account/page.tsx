import { headers } from 'next/headers'
import Link from 'next/link'
import { redirect } from 'next/navigation'
import { getPayload } from 'payload'

import { SignOutButton } from '@/components/account/SignOutButton'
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
    <main style={{ maxWidth: '760px', margin: '48px auto', padding: '0 16px' }}>
      <div
        style={{
          display: 'flex',
          flexWrap: 'wrap',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: '16px',
          borderBottom: '1px solid #e2e8f0',
          paddingBottom: '20px',
        }}
      >
        <div>
          <h1 style={{ fontSize: '26px', fontWeight: 700, margin: 0 }}>My Account</h1>
          <p style={{ marginTop: '6px', fontSize: '14px', color: '#475569' }}>
            {user.name} ({user.email})
          </p>
        </div>
        <div className="btn-row">
          <Link href="/inquiry" className="btn btn-teal">
            New Enquiry
          </Link>
          <SignOutButton />
        </div>
      </div>

      <section style={{ marginTop: '28px' }}>
        <h2 style={{ fontSize: '18px', fontWeight: 600, margin: 0 }}>My Enquiries</h2>
        {enquiries.docs.length === 0 ? (
          <p style={{ marginTop: '12px', fontSize: '14px', color: '#475569' }}>
            You have not submitted any enquiries while signed in yet.
          </p>
        ) : (
          <div style={{ marginTop: '16px', display: 'grid', gap: '12px' }}>
            {enquiries.docs.map((enq) => (
              <div
                key={enq.id}
                style={{
                  display: 'flex',
                  flexWrap: 'wrap',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  gap: '16px',
                  borderRadius: '10px',
                  border: '1px solid #e2e8f0',
                  background: '#fff',
                  padding: '16px',
                }}
              >
                <div>
                  <p style={{ fontFamily: 'monospace', fontSize: '14px', fontWeight: 600, margin: 0 }}>
                    {enq.referenceCode}
                  </p>
                  <p style={{ marginTop: '4px', fontSize: '12px', color: '#64748b' }}>
                    {new Date(enq.createdAt).toLocaleDateString()} &middot; {enq.items?.length ?? 0}{' '}
                    item(s)
                  </p>
                </div>
                <span
                  style={{
                    borderRadius: '9999px',
                    background: '#f1f5f9',
                    padding: '4px 12px',
                    fontSize: '12px',
                    fontWeight: 600,
                    color: '#1e293b',
                  }}
                >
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
