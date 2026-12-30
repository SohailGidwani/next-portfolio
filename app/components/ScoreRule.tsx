"use client"

import { useEffect, useRef, useState } from "react"
import { useSettledInView } from "@/app/hooks/useSettledInView"

/**
 * A grade drawn to scale: the square sits at score / max on a ruled line. The
 * server sends it settled; below the fold it slides out once, when seen. The
 * figure itself is in the text above, so this is hidden from screen readers.
 */
export default function ScoreRule({ score, max }: { score: number; max: number }) {
  const ref = useRef<HTMLDivElement>(null)
  const seen = useSettledInView(ref)
  const [state, setState] = useState<"rest" | "armed" | "go">("rest")
  const at = (score / max) * 100

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return
    if (ref.current && ref.current.getBoundingClientRect().top > window.innerHeight) setState("armed")
  }, [])
  useEffect(() => {
    if (seen) setState((s) => (s === "armed" ? "go" : s))
  }, [seen])

  return (
    <div ref={ref} aria-hidden data-state={state} className="score relative mt-4 h-3">
      <div className="absolute inset-x-0 top-1/2 h-px bg-border" />
      {Array.from({ length: max + 1 }, (_, i) => (
        <span key={i} className="absolute top-[3px] h-1.5 w-px bg-border" style={{ left: `${(i / max) * 100}%` }} />
      ))}
      <div className="score-fill absolute left-0 top-1/2 h-px origin-left bg-accent" style={{ width: `${at}%` }} />
      <span className="score-mark absolute top-1/2 -ml-[3.5px] -mt-[3.5px] h-[7px] w-[7px] rounded-[2px] bg-accent" style={{ left: `${at}%` }} />
    </div>
  )
}
