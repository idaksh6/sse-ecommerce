'use client'

import { useDocumentInfo } from '@payloadcms/ui'
import React from 'react'

const formatDate = (value: unknown) =>
  typeof value === 'string'
    ? new Date(value).toLocaleString('en-IN', {
        day: 'numeric',
        month: 'short',
        year: 'numeric',
        hour: 'numeric',
        minute: '2-digit',
        timeZone: 'Asia/Kolkata',
      })
    : 'Not saved yet'

/** Published state and dates, shown at the top of the "Status & Visibility" card. */
export function DocumentStatusField() {
  const { data, hasPublishedDoc, unpublishedVersionCount } = useDocumentInfo()

  const status = !hasPublishedDoc
    ? { label: 'Draft', tone: 'quoted' }
    : unpublishedVersionCount > 0
      ? { label: 'Unpublished changes', tone: 'new' }
      : { label: 'Published', tone: 'won' }

  return (
    <dl className="sse-doc-status">
      <div>
        <dt>Status</dt>
        <dd>
          <span className={`sse-status-pill sse-status-pill--dot sse-status-pill--${status.tone}`}>
            {status.label}
          </span>
        </dd>
      </div>
      <div>
        <dt>Last modified</dt>
        <dd>{formatDate(data?.updatedAt)}</dd>
      </div>
      <div>
        <dt>Created</dt>
        <dd>{formatDate(data?.createdAt)}</dd>
      </div>
    </dl>
  )
}
