'use client'

import React from 'react'

type EnquiryContactFieldsProps = {
  name: string
  mobile: string
  place: string
  note: string
  website: string
  fieldErrors: Record<string, string>
  onNameChange: (v: string) => void
  onMobileChange: (v: string) => void
  onPlaceChange: (v: string) => void
  onNoteChange: (v: string) => void
  onWebsiteChange: (v: string) => void
}

export function EnquiryContactFields({
  name,
  mobile,
  place,
  note,
  website,
  fieldErrors,
  onNameChange,
  onMobileChange,
  onPlaceChange,
  onNoteChange,
  onWebsiteChange,
}: EnquiryContactFieldsProps) {
  return (
    <div className="form-stack">
      <div
        aria-hidden="true"
        style={{ position: 'absolute', left: '-9999px', width: 0, height: 0, overflow: 'hidden' }}
      >
        <label>
          Website
          <input
            autoComplete="off"
            name="website"
            onChange={(e) => onWebsiteChange(e.target.value)}
            tabIndex={-1}
            type="text"
            value={website}
          />
        </label>
      </div>

      <div className="form-grid-2">
        <div className="field-group">
          <label className="field-label" htmlFor="enq-name">
            Name *
          </label>
          <input
            className="field-input"
            id="enq-name"
            maxLength={60}
            name="name"
            onChange={(e) => onNameChange(e.target.value)}
            placeholder="Your full name"
            required
            type="text"
            value={name}
          />
          {fieldErrors.name ? (
            <small className="field-error" role="alert">
              {fieldErrors.name}
            </small>
          ) : null}
        </div>

        <div className="field-group">
          <label className="field-label" htmlFor="enq-mobile">
            Mobile (10-digit Indian) *
          </label>
          <input
            className="field-input"
            id="enq-mobile"
            name="mobile"
            onChange={(e) => onMobileChange(e.target.value)}
            placeholder="e.g. 9876543210"
            required
            type="tel"
            value={mobile}
          />
          {fieldErrors.mobile ? (
            <small className="field-error" role="alert">
              {fieldErrors.mobile}
            </small>
          ) : null}
        </div>
      </div>

      <div className="field-group">
        <label className="field-label" htmlFor="enq-place">
          Place / Town *
        </label>
        <input
          className="field-input"
          id="enq-place"
          maxLength={100}
          name="place"
          onChange={(e) => onPlaceChange(e.target.value)}
          placeholder="e.g. K.R. Nagar, Mysore, Mandya"
          required
          type="text"
          value={place}
        />
        {fieldErrors.place ? (
          <small className="field-error" role="alert">
            {fieldErrors.place}
          </small>
        ) : null}
      </div>

      <div className="field-group">
        <label className="field-label" htmlFor="enq-note">
          Note (optional)
        </label>
        <textarea
          className="field-textarea"
          id="enq-note"
          maxLength={500}
          name="note"
          onChange={(e) => onNoteChange(e.target.value)}
          placeholder="Delivery location, required length, or site details..."
          rows={3}
          value={note}
        />
        {fieldErrors.note ? (
          <small className="field-error" role="alert">
            {fieldErrors.note}
          </small>
        ) : null}
      </div>
    </div>
  )
}
