"use client"

import { useEffect, useRef, useState } from "react"
import { smoothScrollToId } from "@/app/utils/smoothScroll"

/** Matches the `scroll-mt-24` on every section heading this rail targets. */
export const HEADING_OFFSET = 96

export type TocItem = {
  id: string
  n: string
  label: string
}

/**
 * Quiet right-rail "on this page" list for long article pages.
 * Scroll-spies the numbered sections and highlights the active one.
 * Hidden below 1200px where there is no spare gutter.
 */
export default function SectionTOC({ items }: { items: TocItem[] }) {
  const [active, setActive] = useState<string>(items[0]?.id ?? "")
  // The page header uses the right side itself, so the rail waits for the
  // first section to come up.
  const [shown, setShown] = useState(false)
  // A section picked here stays marked until the reader scrolls on: two short
  // ones at the end of a page can share the same scroll position.
  const picked = useRef<string | null>(null)

  // The current section is the last one whose title has reached the upper
  // part of the screen. Worked out from positions, not from crossing events,
  // so a jump past several sections is right too.
  useEffect(() => {
    let raf = 0
    const check = () => {
      raf = 0
      // Near the end the mark slides down the screen, so short last sections,
      // which can never scroll up to it, still get their turn.
      const vh = window.innerHeight
      const left = document.documentElement.scrollHeight - vh - window.scrollY
      const end = Math.min(1, Math.max(0, 1 - left / (vh * 0.6)))
      const line = vh * (0.35 + 0.6 * end)
      let current: string | null = null
      items.forEach((item, i) => {
        const box = document.getElementById(item.id)?.getBoundingClientRect()
        // No size yet: the page is still behind its loading placeholder.
        if (!box || !box.height) return
        if (i === 0) setShown(box.top < vh * 0.35)
        if (i === 0 || box.top <= line) current = item.id
      })
      if (current) setActive(picked.current ?? current)
    }
    const schedule = () => {
      if (!raf) raf = requestAnimationFrame(check)
    }
    const release = () => {
      picked.current = null
    }
    check()
    // Fires when the real page replaces the placeholder, and as images load.
    const size = new ResizeObserver(schedule)
    size.observe(document.body)
    window.addEventListener("scroll", schedule, { passive: true })
    window.addEventListener("resize", schedule)
    for (const type of ["wheel", "touchmove", "keydown"]) window.addEventListener(type, release, { passive: true })
    return () => {
      cancelAnimationFrame(raf)
      size.disconnect()
      window.removeEventListener("scroll", schedule)
      window.removeEventListener("resize", schedule)
      for (const type of ["wheel", "touchmove", "keydown"]) window.removeEventListener(type, release)
    }
  }, [items])

  // Not scrollIntoView: the browser's smooth behaviour ignores
  // prefers-reduced-motion (measured: it still animated 117 frames under
  // reduce) and paces every jump the same regardless of distance.
  // smoothScrollTo teleports for reduced motion and is distance-proportional,
  // which is what the navbar, hero, and command palette already do.
  const scrollTo = (id: string) => {
    picked.current = id
    setActive(id)
    smoothScrollToId(id, { offset: HEADING_OFFSET })
  }

  return (
    <nav
      aria-label="On this page"
      className={`doc-rail fixed top-1/2 z-30 hidden w-[180px] -translate-y-1/2 transition-[opacity,visibility] duration-200 min-[1200px]:block ${
        shown ? "opacity-100" : "invisible opacity-0"
      }`}
    >
      <p className="mb-3 pl-4 font-mono text-[11px] uppercase tracking-[0.25em] text-muted-foreground">
        On this page
      </p>
      <ul className="space-y-2 border-l border-border">
        {items.map((item) => {
          const isActive = active === item.id
          return (
            <li key={item.id}>
              <button
                type="button"
                onClick={() => scrollTo(item.id)}
                aria-current={isActive ? "true" : undefined}
                className={`-ml-px flex w-full items-baseline gap-2 border-l py-0.5 pl-4 text-left font-body text-[13px] leading-snug transition-colors ${
                  isActive
                    ? "border-accent text-foreground"
                    : "border-transparent text-muted-foreground hover:text-foreground"
                }`}
              >
                <span className="min-w-0">{item.label}</span>
              </button>
            </li>
          )
        })}
      </ul>
    </nav>
  )
}
