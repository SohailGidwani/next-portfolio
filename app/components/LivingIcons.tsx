"use client"

import { useEffect } from "react"

const HOST = "a, button, [role='button'], [data-icons]"
const PLAY_MS = 620

/**
 * Gives every line icon its own small movement (see motion.css). One listener
 * for the whole site: when a mouse enters a control, or a finger presses one,
 * the icons that belong to it play once and finish even if the pointer has
 * already left. Icons inside a nested control wait for that control.
 */
export default function LivingIcons() {
  useEffect(() => {
    const still = window.matchMedia("(prefers-reduced-motion: reduce)")
    const timers = new Map<Element, number>()

    const play = (host: Element) => {
      if (still.matches) return
      host.querySelectorAll("svg.lucide, [data-hop]").forEach((icon) => {
        if (timers.has(icon) || icon.closest(HOST) !== host || icon.closest(".pleasure")) return
        icon.setAttribute("data-lively", "")
        timers.set(
          icon,
          window.setTimeout(() => {
            icon.removeAttribute("data-lively")
            timers.delete(icon)
          }, PLAY_MS),
        )
      })
    }

    const onOver = (e: PointerEvent) => {
      if (e.pointerType !== "mouse" || !(e.target instanceof Element)) return
      const host = e.target.closest(HOST)
      // Moving about inside the same control is not a new visit.
      if (!host || (e.relatedTarget instanceof Node && host.contains(e.relatedTarget))) return
      play(host)
    }
    const onDown = (e: PointerEvent) => {
      if (e.pointerType === "mouse" || !(e.target instanceof Element)) return
      const host = e.target.closest(HOST)
      if (host) play(host)
    }

    document.addEventListener("pointerover", onOver, { passive: true })
    document.addEventListener("pointerdown", onDown, { passive: true })
    return () => {
      document.removeEventListener("pointerover", onOver)
      document.removeEventListener("pointerdown", onDown)
      timers.forEach((t) => window.clearTimeout(t))
    }
  }, [])

  return null
}
