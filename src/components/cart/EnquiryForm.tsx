'use client'

import React, { useState } from 'react'

import { submitCartEnquiryAction } from '@/app/(frontend)/cart/actions'
import type { CartItem } from '@/lib/cart'

type EnquiryFormProps = {
  items: CartItem[]
  onSuccess: (referenceCode: string) => void
}

export function EnquiryForm({ items, onSuccess }: EnquiryFormProps) {
  const [name, setName] = useState('')
  const [mobile, setMobile] = useState('')
  const [place, setPlace] = useState('')
  const [note, setNote] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({})
  const [formError, setFormError] = useState<string | null>(null)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setSubmitting(true)
    setFieldErrors({})
    setFormError(null)

    try {
      const res = await submitCartEnquiryAction({
        name,
        mobile,
        place,
        note,
        items: items.map((i) => ({ productId: i.productId, size: i.size, qty: i.qty })),
      })

      if (!res.ok) {
        setFieldErrors(res.fieldErrors)
        setFormError(res.formError)
        return
      }

      onSuccess(res.referenceCode)
    } catch {
      setFormError('Could not submit your enquiry. Please try again.')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <form noValidate onSubmit={handleSubmit}>
      <h2>Send Enquiry</h2>

      {formError ? <p role="alert">{formError}</p> : null}
      {fieldErrors.items ? <p role="alert">{fieldErrors.items}</p> : null}

      <p>
        <label>
          Name *
          <br />
          <input
            maxLength={60}
            name="name"
            onChange={(e) => setName(e.target.value)}
            required
            type="text"
            value={name}
          />
        </label>
        {fieldErrors.name ? (
          <>
            <br />
            <small role="alert">{fieldErrors.name}</small>
          </>
        ) : null}
      </p>

      <p>
        <label>
          Mobile (10-digit Indian) *
          <br />
          <input
            name="mobile"
            onChange={(e) => setMobile(e.target.value)}
            placeholder="e.g. 9876543210"
            required
            type="tel"
            value={mobile}
          />
        </label>
        {fieldErrors.mobile ? (
          <>
            <br />
            <small role="alert">{fieldErrors.mobile}</small>
          </>
        ) : null}
      </p>

      <p>
        <label>
          Place / Town *
          <br />
          <input
            maxLength={100}
            name="place"
            onChange={(e) => setPlace(e.target.value)}
            required
            type="text"
            value={place}
          />
        </label>
        {fieldErrors.place ? (
          <>
            <br />
            <small role="alert">{fieldErrors.place}</small>
          </>
        ) : null}
      </p>

      <p>
        <label>
          Note (optional)
          <br />
          <textarea
            maxLength={500}
            name="note"
            onChange={(e) => setNote(e.target.value)}
            rows={3}
            value={note}
          />
        </label>
        {fieldErrors.note ? (
          <>
            <br />
            <small role="alert">{fieldErrors.note}</small>
          </>
        ) : null}
      </p>

      <p>
        <button disabled={submitting} type="submit">
          {submitting ? 'Submitting...' : 'Submit Enquiry'}
        </button>
      </p>
    </form>
  )
}
