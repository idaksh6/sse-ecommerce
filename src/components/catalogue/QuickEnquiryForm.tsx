'use client'

import { useRouter } from 'next/navigation'
import React, { useState } from 'react'

import { submitQuickEnquiryAction } from '@/app/(frontend)/product/[slug]/actions'
import { EnquiryContactFields } from '@/components/enquiry/EnquiryContactFields'
import { useShowPriceTag } from '@/components/ui/PriceVisibilityContext'
import { MAX_CART_QTY } from '@/lib/cart'
import { buildTelLink, buildWhatsAppLink } from '@/lib/contact-links'

type SizeOption = {
  size: string
  classOrThickness?: string | null
  rate?: number | null
  unit: string
  inStock?: boolean | null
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
  const showPriceTag = useShowPriceTag()
  const [selectedQtys, setSelectedQtys] = useState<Record<string, number>>(() => {
    const first = sizes.find((s) => s.inStock !== false)
    return first ? { [first.size]: 1 } : {}
  })
  const [name, setName] = useState('')
  const [mobile, setMobile] = useState('')
  const [place, setPlace] = useState('')
  const [note, setNote] = useState('')
  const [website, setWebsite] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({})
  const [formError, setFormError] = useState<string | null>(null)

  if (sizes.length === 0) return null

  const allOutOfStock = sizes.every((s) => s.inStock === false)
  const selectedItems = sizes
    .filter((s) => selectedQtys[s.size] != null)
    .map((s) => ({ size: s.size, qty: selectedQtys[s.size] }))
  const firstSelected = selectedItems[0] ?? { size: sizes[0].size, qty: 1 }
  const waHref = buildWhatsAppLink({
    phone: primaryWhatsapp || primaryPhone,
    productName,
    size:
      selectedItems.length > 1
        ? `${firstSelected.size} (+${selectedItems.length - 1} more)`
        : firstSelected.size,
    qty: firstSelected.qty,
  })
  const telHref = buildTelLink(primaryPhone)

  const toggleSize = (size: string) => {
    setSelectedQtys((prev) => {
      if (prev[size] != null) {
        const next = { ...prev }
        delete next[size]
        return next
      }
      return { ...prev, [size]: 1 }
    })
  }

  const updateSizeQty = (size: string, nextQty: number) => {
    const clamped = Math.max(1, Math.min(MAX_CART_QTY, Math.floor(nextQty) || 1))
    setSelectedQtys((prev) => ({ ...prev, [size]: clamped }))
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (selectedItems.length === 0) {
      setFormError('Please select at least one size.')
      return
    }
    setSubmitting(true)
    setFieldErrors({})
    setFormError(null)

    try {
      const res = await submitQuickEnquiryAction({
        productId,
        items: selectedItems,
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

        <div className="field-group">
          <span className="field-label">Select Size(s) &amp; Quantity *</span>
          <div className="jp-multi-sizes">
            {sizes.map((s) => {
              const checked = selectedQtys[s.size] != null
              const rowQty = selectedQtys[s.size] ?? 1
              return (
                <div
                  key={s.size}
                  className={`jp-multi-size-row${checked ? ' is-selected' : ''}`}
                >
                  <label className="jp-multi-size-check">
                    <input
                      type="checkbox"
                      checked={checked}
                      disabled={s.inStock === false}
                      onChange={() => toggleSize(s.size)}
                    />
                    <span>
                      <strong>{s.size}</strong>
                      {s.classOrThickness ? ` (${s.classOrThickness})` : ''}
                      <small>
                        {!showPriceTag
                          ? ' · Enquire for rate'
                          : callForRate || s.rate == null
                            ? ' · Call for rate'
                            : ` · ₹${s.rate} ${s.unit}`}
                        {s.inStock === false ? ' · Out of stock' : ''}
                      </small>
                    </span>
                  </label>

                  {checked ? (
                    <input
                      aria-label={`Quantity for ${s.size}`}
                      className="field-input jp-multi-size-qty"
                      max={MAX_CART_QTY}
                      min={1}
                      onChange={(e) => updateSizeQty(s.size, Number(e.target.value))}
                      type="number"
                      value={rowQty}
                    />
                  ) : null}
                </div>
              )
            })}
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
          <button className="btn btn-orange btn-sm" disabled={submitting || allOutOfStock} type="submit">
            {allOutOfStock ? 'Out of stock' : submitting ? 'Submitting...' : 'Send Quick Enquiry'}
          </button>
        </div>
      </form>
    </div>
  )
}
