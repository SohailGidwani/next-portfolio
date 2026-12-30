"use client"

import { useRef, type PointerEvent, type ReactNode } from "react"

const REACH = 84 // px from the pointer at which a chip stops reacting
const LIFT = 6

/**
 * A run of chips that behaves like keys: they rise in a wave under a mouse,
 * and a tap sends one ripple out through the rest. Mark each child data-key.
 */
export default function KeyRow({ children, className = "" }: { children: ReactNode; className?: string }) {
  const ref = useRef<HTMLDivElement>(null)
  const keys = () => Array.from(ref.current?.querySelectorAll<HTMLElement>("[data-key]") ?? [])
  const still = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches

  // offsetLeft/Top ignore transforms, so a raised chip does not chase itself.
  const distance = (key: HTMLElement, e: PointerEvent) => {
    const box = ref.current!.getBoundingClientRect()
    const dx = e.clientX - box.left - key.offsetLeft - key.offsetWidth / 2
    const dy = e.clientY - box.top - key.offsetTop - key.offsetHeight / 2
    // From the chip's edge, not its middle, so long names react as readily.
    return Math.hypot(Math.max(0, Math.abs(dx) - key.offsetWidth / 2), dy)
  }

  const move = (e: PointerEvent) => {
    if (e.pointerType !== "mouse" || still()) return
    for (const key of keys()) {
      const d = distance(key, e)
      const k = Math.max(0, 1 - d / REACH)
      key.style.setProperty("--lift", `${(-LIFT * k * k).toFixed(2)}px`)
      key.toggleAttribute("data-near", d < key.offsetHeight / 2 + 2)
    }
  }
  const leave = () => {
    for (const key of keys()) {
      key.style.removeProperty("--lift")
      key.removeAttribute("data-near")
    }
  }
  const tap = (e: PointerEvent) => {
    if (e.pointerType === "mouse" || still()) return
    for (const key of keys())
      key.animate([{ transform: "none" }, { transform: `translateY(-${LIFT}px)` }, { transform: "none" }], {
        duration: 360,
        delay: distance(key, e) * 1.1,
        easing: "cubic-bezier(0.23, 1, 0.32, 1)",
      })
  }

  return (
    <div ref={ref} onPointerMove={move} onPointerLeave={leave} onPointerUp={tap} className={`key-row relative ${className}`}>
      {children}
    </div>
  )
}
