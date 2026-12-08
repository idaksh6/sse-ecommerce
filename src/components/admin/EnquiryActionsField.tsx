'use client'

import { useDocumentInfo, useFormFields } from '@payloadcms/ui'
import React from 'react'

import { buildTelLink, buildWhatsAppLink } from '@/lib/contact-links'

export function EnquiryActionsField() {
  const { initialData } = useDocumentInfo()
  const formMobile = useFormFields(([fields]) => fields.mobile?.value)
  const formName = useFormFields(([fields]) => fields.name?.value)
  const formRef = useFormFields(([fields]) => fields.referenceCode?.value)

  const mobile =
    (typeof formMobile === 'string' && formMobile) ||
    (typeof initialData?.mobile === 'string' ? initialData.mobile : '')
  const name =
    (typeof formName === 'string' && formName) ||
    (typeof initialData?.name === 'string' ? initialData.name : 'Customer')
  const referenceCode =
    (typeof formRef === 'string' && formRef) ||
    (typeof initialData?.referenceCode === 'string' ? initialData.referenceCode : '')

  const telHref = buildTelLink(mobile)
  const waHref = buildWhatsAppLink({
    phone: mobile,
    customText: referenceCode
      ? `Hello ${name}, this is SSE Hardware regarding your enquiry ${referenceCode}.`
      : `Hello ${name}, this is SSE Hardware regarding your enquiry.`,
  })

  if (!telHref && !waHref) {
    return null
  }

  return (
    <div className="sse-enquiry-actions">
      <div className="sse-enquiry-actions__label">Quick Contact ({mobile})</div>
      <div className="sse-enquiry-actions__buttons">
        {telHref ? (
          <a className="sse-action-btn sse-action-btn--call" href={telHref}>
            Call Customer
          </a>
        ) : null}
        {waHref ? (
          <a
            className="sse-action-btn sse-action-btn--whatsapp"
            href={waHref}
            rel="noopener noreferrer"
            target="_blank"
          >
            WhatsApp
          </a>
        ) : null}
      </div>
    </div>
  )
}
