'use client'

import Link from 'next/link'
import { useRouter } from 'next/navigation'
import React, { useState } from 'react'

import { accountInputStyle } from './AccountCard'

export function ResetPasswordForm({ token }: { token: string }) {
  const router = useRouter()
  const [password, setPassword] = useState('')
  const [confirm, setConfirm] = useState('')
  const [show, setShow] = useState(false)
  const [error, setError] = useState('')
  const [expired, setExpired] = useState(false)
  const [loading, setLoading] = useState(false)

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setError('')
    setExpired(false)
    if (password !== confirm) {
      setError('The two passwords do not match.')
      return
    }
    setLoading(true)
    try {
      const res = await fetch('/api/customers/reset-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ token, password }),
      })
      if (!res.ok) {
        // 403 means the link was already used or is too old
        setExpired(res.status === 403)
        setError(
          res.status === 403
            ? 'This link has expired or was already used.'
            : 'Could not set the new password. Please try again.',
        )
        setLoading(false)
        return
      }
      // A successful reset also signs the customer in
      router.replace('/account')
      router.refresh()
    } catch {
      setError('Something went wrong. Please try again.')
      setLoading(false)
    }
  }

  const type = show ? 'text' : 'password'

  return (
    <form onSubmit={handleSubmit} style={{ marginTop: '20px', display: 'grid', gap: '16px' }}>
      {error ? (
        <div className="form-alert" role="alert">
          {error}{' '}
          {expired ? (
            <Link href="/forgot-password" style={{ textDecoration: 'underline' }}>
              Get a new link
            </Link>
          ) : null}
        </div>
      ) : null}
      <div>
        <label htmlFor="password" style={{ display: 'block', fontSize: '14px', fontWeight: 600 }}>
          New password (at least 6 characters) *
        </label>
        <input
          id="password"
          type={type}
          autoComplete="new-password"
          required
          minLength={6}
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          style={accountInputStyle}
        />
      </div>
      <div>
        <label htmlFor="confirm" style={{ display: 'block', fontSize: '14px', fontWeight: 600 }}>
          Repeat new password *
        </label>
        <input
          id="confirm"
          type={type}
          autoComplete="new-password"
          required
          minLength={6}
          value={confirm}
          onChange={(e) => setConfirm(e.target.value)}
          style={accountInputStyle}
        />
      </div>
      <label style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '14px' }}>
        <input type="checkbox" checked={show} onChange={(e) => setShow(e.target.checked)} />
        Show password
      </label>
      <button
        type="submit"
        disabled={loading}
        className="btn btn-teal"
        style={{ width: '100%', justifyContent: 'center' }}
      >
        {loading ? 'Saving...' : 'Save new password'}
      </button>
    </form>
  )
}
