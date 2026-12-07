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
    <>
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

      <p>
        <label>
          Name *
          <br />
          <input
            maxLength={60}
            name="name"
            onChange={(e) => onNameChange(e.target.value)}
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
            onChange={(e) => onMobileChange(e.target.value)}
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
            onChange={(e) => onPlaceChange(e.target.value)}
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
            onChange={(e) => onNoteChange(e.target.value)}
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
    </>
  )
}
