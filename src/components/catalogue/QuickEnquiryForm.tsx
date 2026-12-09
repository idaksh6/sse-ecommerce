'use client'

import { useRouter } from 'next/navigation'
import React, { useState } from 'react'

import { submitQuickEnquiryAction } from '@/app/(frontend)/product/[slug]/actions'
import { EnquiryContactFields } from '@/components/enquiry/EnquiryContactFields'
import { MAX_CART_QTY } from '@/lib/cart'
import { buildTelLink, buildWhatsAppLink } from '@/lib/contact-links'

type SizeOption = {
  size: string
  classOrThickness?: string | null
  rate?: number | null
  unit: string
}

type QuickEnquiryFormProps = {
  productId: number
  productName: string
  callForRate: boolean
  sizes: SizeOption[]
  primaryPhone: string | null
  primaryWhatsapp: string | null
}

export function QuickEnquiryForm({
  productId,
  productName,
  callForRate,
  sizes,
  primaryPhone,
  primaryWhatsapp,
}: QuickEnquiryFormProps) {
  const router = useRouter()
  const [selectedSize, setSelectedSize] = useState(sizes[0]?.size ?? '')
  const [qty, setQty] = useState(1)
  const [name, setName] = useState('')
  const [mobile, setMobile] = useState('')
  const [place, setPlace] = useState('')
  const [note, setNote] = useState('')
  const [website, setWebsite] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({})
  const [formError, setFormError] = useState<string | null>(null)

  if (sizes.length === 0) return null

  const activeSize = sizes.find((s) => s.size === selectedSize) ?? sizes[0]
  const waHref = buildWhatsAppLink({
    phone: primaryWhatsapp || primaryPhone,
    productName,
    size: activeSize.size,
    qty,
  })
  const telHref = buildTelLink(primaryPhone)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setSubmitting(true)
    setFieldErrors({})
    setFormError(null)

    try {
      const res = await submitQuickEnquiryAction({
        productId,
        size: activeSize.size,
        qty,
        name,
        mobile,
        place,
        note,
        website,
      })

      if (!res.ok) {
        setFieldErrors(res.fieldErrors)
        setFormError(res.formError)
        return
      }

      router.push(`/thank-you?ref=${encodeURIComponent(res.referenceCode)}`)
    } catch {
      setFormError('Could not submit your enquiry. Please try again.')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="form-stack">
      {waHref || telHref ? (
        <div className="btn-row">
          {waHref ? (
            <a className="btn btn-wa btn-sm" href={waHref} rel="noopener noreferrer" target="_blank">
              <span className="ms" aria-hidden="true">
                chat
              </span>
              Enquire on WhatsApp
            </a>
          ) : null}
          {telHref ? (
            <a className="btn btn-white btn-sm" href={telHref}>
              <span className="ms" aria-hidden="true">
                call
              </span>
              Call {primaryPhone}
            </a>
          ) : null}
        </div>
      ) : null}

      <form className="form-stack" noValidate onSubmit={handleSubmit}>
        {formError ? (
          <p className="form-alert" role="alert">
            {formError}
          </p>
        ) : null}

        <div className="form-grid-2">
          <div className="field-group">
            <label className="field-label" htmlFor="quick-size">
              Size *
            </label>
            <select
              className="field-select"
              id="quick-size"
              onChange={(e) => setSelectedSize(e.target.value)}
              value={activeSize.size}
            >
              {sizes.map((s) => (
                <option key={s.size} value={s.size}>
                  {s.size}
                  {s.classOrThickness ? ` (${s.classOrThickness})` : ''}
                  {callForRate || s.rate == null ? ' — Call for rate' : ` — ₹${s.rate} ${s.unit}`}
                </option>
              ))}
            </select>
          </div>

          <div className="field-group">
            <label className="field-label" htmlFor="quick-qty">
              Quantity *
            </label>
            <input
              className="field-input"
              id="quick-qty"
              max={MAX_CART_QTY}
              min={1}
              onChange={(e) => setQty(Math.max(1, Math.floor(Number(e.target.value) || 1)))}
              step={1}
              type="number"
              value={qty}
            />
          </div>
        </div>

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

        <div className="btn-row">
          <button className="btn btn-orange btn-sm" disabled={submitting} type="submit">
            {submitting ? 'Submitting...' : 'Send Quick Enquiry'}
          </button>
        </div>
      </form>
    </div>
  )
}
