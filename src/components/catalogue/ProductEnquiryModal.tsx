'use client'

import React, { useEffect } from 'react'

import { QuickEnquiryForm } from '@/components/catalogue/QuickEnquiryForm'

type SizeOption = {
  size: string
  classOrThickness?: string | null
  rate?: number | null
  unit: string
  inStock?: boolean | null
}

type ProductEnquiryModalProps = {
  open: boolean
  onClose: () => void
  productId: number
  productName: string
  brandName?: string | null
  imgSrc: string
  callForRate: boolean
  sizes: SizeOption[]
  primaryPhone: string | null
  primaryWhatsapp: string | null
}

export function ProductEnquiryModal({
  open,
  onClose,
  productId,
  productName,
  brandName,
  imgSrc,
  callForRate,
  sizes,
  primaryPhone,
  primaryWhatsapp,
}: ProductEnquiryModalProps) {
  useEffect(() => {
    if (!open) return
    const prevOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose()
    }
    document.addEventListener('keydown', onKeyDown)
    return () => {
      document.body.style.overflow = prevOverflow
      document.removeEventListener('keydown', onKeyDown)
    }
  }, [open, onClose])

  if (!open) return null

  return (
    <div
      className="enq-modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby="enq-modal-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose()
      }}
    >
      <div className="enq-modal">
        <div className="enq-modal-head">
          <div className="enq-modal-prod">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={imgSrc} alt={productName} width={56} height={56} />
            <div>
              {brandName ? <span className="enq-modal-brand">{brandName}</span> : null}
              <h2 id="enq-modal-title">{productName}</h2>
            </div>
          </div>
          <button
            type="button"
            className="icon-btn icon-btn--plain"
            aria-label="Close enquiry form"
            onClick={onClose}
          >
            <span className="ms" aria-hidden="true">
              close
            </span>
          </button>
        </div>

        <div className="enq-modal-body">
          <QuickEnquiryForm
            callForRate={callForRate}
            primaryPhone={primaryPhone}
            primaryWhatsapp={primaryWhatsapp}
            productId={productId}
            productName={productName}
            sizes={sizes}
          />
        </div>
      </div>
    </div>
  )
}
