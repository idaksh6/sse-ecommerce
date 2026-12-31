'use client'

import { usePathname } from 'next/navigation'
import { useEffect } from 'react'

/** Adds a subtle right-arrow scroll button to horizontally overflowing containers on mobile/tablet. */
export function HorizontalScrollHint() {
  const pathname = usePathname()

  useEffect(() => {
    const cleanups: (() => void)[] = []
    const candidates = Array.from(
      document.querySelectorAll<HTMLElement>('.table-wrap, .data-table-wrap, .jp-size-chips'),
    )

    for (const el of candidates) {
      if (el.scrollWidth <= el.clientWidth + 4) continue

      const parent = el.parentElement
      if (!parent) continue

      const prevPos = getComputedStyle(parent).position
      if (prevPos === 'static') {
        parent.style.position = 'relative'
      }

      const btn = document.createElement('button')
      btn.type = 'button'
      btn.className = 'hscroll-arrow'
      btn.setAttribute('aria-label', 'Scroll right')
      btn.innerHTML = '<span class="ms" aria-hidden="true">chevron_right</span>'

      const updateVisibility = () => {
        const atEnd = el.scrollLeft + el.clientWidth >= el.scrollWidth - 4
        const hasOverflow = el.scrollWidth > el.clientWidth + 4
        btn.style.opacity = hasOverflow && !atEnd ? '1' : '0'
        btn.style.pointerEvents = hasOverflow && !atEnd ? 'auto' : 'none'
      }

      const onClick = () => {
        el.scrollBy({ left: 180, behavior: 'smooth' })
      }

      btn.addEventListener('click', onClick)
      el.addEventListener('scroll', updateVisibility, { passive: true })
      window.addEventListener('resize', updateVisibility)

      parent.appendChild(btn)
      updateVisibility()

      cleanups.push(() => {
        btn.removeEventListener('click', onClick)
        el.removeEventListener('scroll', updateVisibility)
        window.removeEventListener('resize', updateVisibility)
        btn.remove()
      })
    }

    return () => {
      for (const fn of cleanups) fn()
    }
  }, [pathname])

  return null
}
