'use client'

import React, { useState } from 'react'

import { submitCartEnquiryAction } from '@/app/(frontend)/cart/actions'
import { EnquiryContactFields } from '@/components/enquiry/EnquiryContactFields'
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
  const [website, setWebsite] = useState('')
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
        website,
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

      <EnquiryContactFields
        fieldErrors={fieldErrors}
        mobile={mobile}
        name={name}
        note={note}
        onMobileChange={setMobile}
        onNameChange={setName}
        onNoteChange={setNote}
        onPlaceChange={setPlace}
        onWebsiteChange={setWebsite}
        place={place}
        website={website}
      />

      <p>
        <button disabled={submitting} type="submit">
          {submitting ? 'Submitting...' : 'Submit Enquiry'}
        </button>
      </p>
    </form>
  )
}
