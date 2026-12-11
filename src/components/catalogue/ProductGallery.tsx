'use client'

import React, { useEffect, useState } from 'react'

export type GalleryImage = {
  id: number | string
  src: string
  thumbSrc: string
  alt: string
}

export function ProductGallery({ images }: { images: GalleryImage[] }) {
  const [activeIdx, setActiveIdx] = useState(0)
  const [zoomOrigin, setZoomOrigin] = useState('50% 50%')
  const [isZoomed, setIsZoomed] = useState(false)
  const [lightboxOpen, setLightboxOpen] = useState(false)

  useEffect(() => {
    if (!lightboxOpen) return
    const prev = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setLightboxOpen(false)
      if (e.key === 'ArrowRight' && images.length > 1) {
        setActiveIdx((i) => (i + 1) % images.length)
      }
      if (e.key === 'ArrowLeft' && images.length > 1) {
        setActiveIdx((i) => (i - 1 + images.length) % images.length)
      }
    }
    document.addEventListener('keydown', onKey)
    return () => {
      document.body.style.overflow = prev
      document.removeEventListener('keydown', onKey)
    }
  }, [lightboxOpen, images.length])

  const active = images[activeIdx] ?? images[0]
  if (!active) return null

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect()
    const x = ((e.clientX - rect.left) / rect.width) * 100
    const y = ((e.clientY - rect.top) / rect.height) * 100
    setZoomOrigin(`${x.toFixed(1)}% ${y.toFixed(1)}%`)
    setIsZoomed(true)
  }

  return (
    <div className="jp-product-gallery">
      <div
        className={`product-main-img jp-zoom-stage${isZoomed ? ' is-zoomed' : ''}`}
        onMouseMove={handleMouseMove}
        onMouseLeave={() => setIsZoomed(false)}
        onClick={() => setLightboxOpen(true)}
        role="button"
        tabIndex={0}
        aria-label={`Zoom ${active.alt}`}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault()
            setLightboxOpen(true)
          }
        }}
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          alt={active.alt}
          src={active.src}
          width={800}
          height={600}
          style={{ transformOrigin: zoomOrigin }}
        />
        <span className="jp-zoom-badge" aria-hidden="true">
          <span className="ms">zoom_in</span>
        </span>
      </div>

      {images.length > 1 ? (
        <div className="product-thumbs">
          {images.map((img, idx) => (
            <button
              key={img.id}
              type="button"
              className={`jp-thumb-btn${idx === activeIdx ? ' is-active' : ''}`}
              aria-label={`View image ${idx + 1}`}
              aria-pressed={idx === activeIdx}
              onClick={() => setActiveIdx(idx)}
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img alt={img.alt} src={img.thumbSrc} width={320} height={240} />
            </button>
          ))}
        </div>
      ) : null}

      {lightboxOpen ? (
        <div
          className="jp-lightbox"
          role="dialog"
          aria-modal="true"
          aria-label={active.alt}
          onClick={(e) => {
            if (e.target === e.currentTarget) setLightboxOpen(false)
          }}
        >
          <button
            type="button"
            className="jp-lightbox-close"
            aria-label="Close image"
            onClick={() => setLightboxOpen(false)}
          >
            <span className="ms" aria-hidden="true">
              close
            </span>
          </button>

          {images.length > 1 ? (
            <button
              type="button"
              className="jp-lightbox-nav jp-lightbox-prev"
              aria-label="Previous image"
              onClick={() => setActiveIdx((i) => (i - 1 + images.length) % images.length)}
            >
              <span className="ms" aria-hidden="true">
                chevron_left
              </span>
            </button>
          ) : null}

          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img className="jp-lightbox-img" src={active.src} alt={active.alt} />

          {images.length > 1 ? (
            <button
              type="button"
              className="jp-lightbox-nav jp-lightbox-next"
              aria-label="Next image"
              onClick={() => setActiveIdx((i) => (i + 1) % images.length)}
            >
              <span className="ms" aria-hidden="true">
                chevron_right
              </span>
            </button>
          ) : null}
        </div>
      ) : null}
    </div>
  )
}
