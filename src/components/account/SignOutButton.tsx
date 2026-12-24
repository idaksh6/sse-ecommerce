'use client'

import { useRouter } from 'next/navigation'
import React, { useState } from 'react'

export function SignOutButton() {
  const router = useRouter()
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState(false)

  const handleSignOut = async () => {
    setBusy(true)
    setError(false)
    try {
      const res = await fetch('/api/customers/logout', { method: 'POST', credentials: 'include' })
      if (!res.ok) throw new Error('Sign out failed')
      router.replace('/login')
      router.refresh()
    } catch {
      setError(true)
      setBusy(false)
    }
  }

  return (
    <>
      <button className="btn btn-white" disabled={busy} onClick={handleSignOut} type="button">
        {busy ? 'Signing out...' : 'Sign out'}
      </button>
      {error ? (
        <p className="form-alert" role="alert">
          Could not sign out. Please try again.
        </p>
      ) : null}
    </>
  )
}
