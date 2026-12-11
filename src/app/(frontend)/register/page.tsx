'use client'

import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { useState } from 'react'

const inputStyle: React.CSSProperties = {
  width: '100%',
  padding: '10px 12px',
  borderRadius: '8px',
  border: '1px solid #cbd5e1',
  fontSize: '14px',
  background: '#fff',
  marginTop: '6px',
  boxSizing: 'border-box',
}

export default function RegisterPage() {
  const router = useRouter()
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [mobile, setMobile] = useState('')
  const [place, setPlace] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setError('')
    setLoading(true)

    try {
      const res = await fetch('/api/customers', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, email, mobile, place, password }),
      })
      const data = await res.json()

      if (!res.ok) {
        setError(data?.errors?.[0]?.message || data?.message || 'Registration failed.')
        setLoading(false)
        return
      }

      await fetch('/api/customers/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),
      })

      router.push('/account')
      router.refresh()
    } catch {
      setError('Something went wrong. Please try again.')
      setLoading(false)
    }
  }

  return (
    <main style={{ maxWidth: '440px', margin: '48px auto', padding: '0 16px' }}>
      <div
        style={{
          background: '#fff',
          border: '1px solid #e2e8f0',
          borderRadius: '14px',
          padding: '28px',
          boxShadow: '0 4px 16px rgba(15, 23, 42, 0.05)',
        }}
      >
        <h1 style={{ fontSize: '24px', fontWeight: 700, margin: 0 }}>Create Customer Account</h1>
        <p style={{ marginTop: '8px', fontSize: '14px', color: '#475569' }}>
          Registration is optional. You can{' '}
          <Link href="/" style={{ color: '#0f766e', textDecoration: 'underline' }}>
            continue as a guest
          </Link>{' '}
          anytime.
        </p>

        <form onSubmit={handleSubmit} style={{ marginTop: '20px', display: 'grid', gap: '16px' }}>
          {error && (
            <div
              style={{
                borderRadius: '8px',
                border: '1px solid #fecaca',
                background: '#fef2f2',
                padding: '10px 12px',
                fontSize: '13px',
                color: '#b91c1c',
              }}
            >
              {error}
            </div>
          )}

          <div>
            <label htmlFor="name" style={{ display: 'block', fontSize: '14px', fontWeight: 600 }}>
              Full Name *
            </label>
            <input
              id="name"
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              style={inputStyle}
            />
          </div>

          <div>
            <label htmlFor="email" style={{ display: 'block', fontSize: '14px', fontWeight: 600 }}>
              Email *
            </label>
            <input
              id="email"
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              style={inputStyle}
            />
          </div>

          <div>
            <label htmlFor="mobile" style={{ display: 'block', fontSize: '14px', fontWeight: 600 }}>
              Mobile Number (10 digits) *
            </label>
            <input
              id="mobile"
              type="tel"
              required
              value={mobile}
              onChange={(e) => setMobile(e.target.value)}
              placeholder="9876543210"
              style={inputStyle}
            />
          </div>

          <div>
            <label htmlFor="place" style={{ display: 'block', fontSize: '14px', fontWeight: 600 }}>
              City / Place
            </label>
            <input
              id="place"
              type="text"
              value={place}
              onChange={(e) => setPlace(e.target.value)}
              style={inputStyle}
            />
          </div>

          <div>
            <label htmlFor="password" style={{ display: 'block', fontSize: '14px', fontWeight: 600 }}>
              Password *
            </label>
            <div style={{ position: 'relative', marginTop: '6px' }}>
              <input
                id="password"
                type={showPassword ? 'text' : 'password'}
                required
                minLength={6}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                style={{ ...inputStyle, marginTop: 0, paddingRight: '42px' }}
              />
              <button
                type="button"
                onClick={() => setShowPassword((prev) => !prev)}
                aria-label={showPassword ? 'Hide password' : 'Show password'}
                style={{
                  position: 'absolute',
                  right: '8px',
                  top: '50%',
                  transform: 'translateY(-50%)',
                  background: 'transparent',
                  border: 'none',
                  cursor: 'pointer',
                  padding: '4px',
                  display: 'flex',
                  alignItems: 'center',
                  color: '#64748b',
                }}
              >
                <span className="ms" aria-hidden="true" style={{ fontSize: '20px' }}>
                  {showPassword ? 'visibility_off' : 'visibility'}
                </span>
              </button>
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="btn btn-teal"
            style={{ width: '100%', justifyContent: 'center', marginTop: '4px' }}
          >
            {loading ? 'Creating account...' : 'Register'}
          </button>
        </form>

        <p style={{ marginTop: '20px', textAlign: 'center', fontSize: '14px', color: '#475569' }}>
          Already have an account?{' '}
          <Link href="/login" style={{ color: '#0f766e', fontWeight: 600, textDecoration: 'underline' }}>
            Sign in
          </Link>
        </p>
      </div>
    </main>
  )
}
