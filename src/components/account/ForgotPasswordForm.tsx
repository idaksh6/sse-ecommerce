'use client'

import React, { useState } from 'react'

import { accountInputStyle } from './AccountCard'

export function ForgotPasswordForm() {
  const [email, setEmail] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const [sent, setSent] = useState(false)

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setError('')
    setLoading(true)
    try {
      const res = await fetch('/api/customers/forgot-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email }),
      })
      if (!res.ok) throw new Error('Request failed')
      setSent(true)
    } catch {
      setError('We could not send the email. Please try again in a minute, or call us for help.')
    } finally {
      setLoading(false)
    }
  }

  // Same message whether or not the account exists, so emails can't be guessed here
  if (sent) {
    return (
      <p className="form-success" role="status" style={{ display: 'block', marginTop: '20px' }}>
        If an account uses this email, we have sent a link to set a new password. It expires in 1
        hour. Please check your spam folder too.
      </p>
    )
  }

  return (
    <form onSubmit={handleSubmit} style={{ marginTop: '20px', display: 'grid', gap: '16px' }}>
      {error ? (
        <div className="form-alert" role="alert">
          {error}
        </div>
      ) : null}
      <div>
        <label htmlFor="email" style={{ display: 'block', fontSize: '14px', fontWeight: 600 }}>
          Email *
        </label>
        <input
          id="email"
          type="email"
          autoComplete="email"
          required
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          style={accountInputStyle}
        />
      </div>
      <button
        type="submit"
        disabled={loading}
        className="btn btn-teal"
        style={{ width: '100%', justifyContent: 'center' }}
      >
        {loading ? 'Sending...' : 'Send reset link'}
      </button>
    </form>
  )
}
