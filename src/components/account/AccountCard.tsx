import React from 'react'

export const accountInputStyle: React.CSSProperties = {
  width: '100%',
  padding: '10px 12px',
  borderRadius: '8px',
  border: '1px solid #cbd5e1',
  fontSize: '14px',
  background: '#fff',
  marginTop: '6px',
  boxSizing: 'border-box',
}

/** White card used by the password pages; matches the sign in page. */
export function AccountCard({
  title,
  intro,
  children,
}: {
  title: string
  intro?: string
  children: React.ReactNode
}) {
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
        <h1 style={{ fontSize: '24px', fontWeight: 700, margin: 0 }}>{title}</h1>
        {intro ? (
          <p style={{ marginTop: '8px', fontSize: '14px', color: '#475569' }}>{intro}</p>
        ) : null}
        {children}
      </div>
    </main>
  )
}
