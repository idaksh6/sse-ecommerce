import type { Metadata } from 'next'
import Link from 'next/link'

import { AccountCard } from '@/components/account/AccountCard'
import { ResetPasswordForm } from '@/components/account/ResetPasswordForm'

export const metadata: Metadata = {
  title: 'Set New Password | SSE Hardware',
  robots: { index: false, follow: false },
  // Keeps the one-time link out of requests to other sites
  referrer: 'no-referrer',
}

export default async function ResetPasswordPage({
  searchParams,
}: {
  searchParams: Promise<{ token?: string | string[] }>
}) {
  const { token } = await searchParams

  return (
    <AccountCard title="Set New Password">
      {typeof token === 'string' && token ? (
        <ResetPasswordForm token={token} />
      ) : (
        <p className="form-alert" style={{ marginTop: '20px' }}>
          This link is not complete.{' '}
          <Link href="/forgot-password" style={{ textDecoration: 'underline' }}>
            Get a new link
          </Link>
        </p>
      )}
    </AccountCard>
  )
}
