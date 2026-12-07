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
    <div>
      {waHref || telHref ? (
        <p>
          {waHref ? (
            <>
              <a href={waHref} rel="noopener noreferrer" target="_blank">
                Enquire on WhatsApp
              </a>{' '}
            </>
          ) : null}
          {telHref ? <a href={telHref}>Call {primaryPhone}</a> : null}
        </p>
      ) : null}

      <form noValidate onSubmit={handleSubmit}>
          {formError ? <p role="alert">{formError}</p> : null}

          <p>
            <label>
              Size *
              <br />
              <select onChange={(e) => setSelectedSize(e.target.value)} value={activeSize.size}>
                {sizes.map((s) => (
                  <option key={s.size} value={s.size}>
                    {s.size}
                    {s.classOrThickness ? ` (${s.classOrThickness})` : ''}
                    {callForRate || s.rate == null ? ' — Call for rate' : ` — ₹${s.rate} ${s.unit}`}
                  </option>
                ))}
              </select>
            </label>
          </p>

          <p>
            <label>
              Quantity *
              <br />
              <input
                max={MAX_CART_QTY}
                min={1}
                onChange={(e) => setQty(Math.max(1, Math.floor(Number(e.target.value) || 1)))}
                step={1}
                type="number"
                value={qty}
              />
            </label>
          </p>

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
              {submitting ? 'Submitting...' : 'Send Quick Enquiry'}
            </button>
          </p>
        </form>
    </div>
  )
}
