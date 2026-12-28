import type { Metadata } from 'next'
import Link from 'next/link'

import { AccountCard } from '@/components/account/AccountCard'
import { ForgotPasswordForm } from '@/components/account/ForgotPasswordForm'

export const metadata: Metadata = {
  title: 'Forgot Password | SSE Hardware',
  robots: { index: false, follow: false },
}

export default function ForgotPasswordPage() {
  return (
    <AccountCard
      title="Forgot Password"
      intro="Enter the email you registered with and we will send you a link to set a new password."
    >
      <ForgotPasswordForm />
      <p style={{ marginTop: '20px', textAlign: 'center', fontSize: '14px' }}>
        <Link href="/login" style={{ color: '#0f766e', fontWeight: 600, textDecoration: 'underline' }}>
          Back to sign in
        </Link>
      </p>
    </AccountCard>
  )
}
