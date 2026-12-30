"use client"

import { useEffect, useRef, useState } from "react"
import { useInView } from "framer-motion"

/**
 * A figure whose digits roll into place like a counter, one after another.
 * The server sends the plain figure: it is an LCP candidate, so it must paint
 * at once. The wheels exist only while they turn, so copied text, search
 * engines and screen readers only ever get the real number.
 */
export default function AnimatedCounter({ text, className = "" }: { text: string; className?: string }) {
  const ref = useRef<HTMLSpanElement>(null)
  const inView = useInView(ref, { once: true, margin: "-50px" })
  const [rolling, setRolling] = useState(false)
  const played = useRef(false)

  useEffect(() => {
    if (!inView || played.current) return
    played.current = true
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return
    setRolling(true)
  }, [inView])

  useEffect(() => {
    if (!rolling || !ref.current) return
    const wheels = Array.from(ref.current.querySelectorAll<HTMLElement>("[data-wheel]"))
    const runs = wheels.map((wheel, i) =>
      wheel.animate(
        [{ transform: `translateY(${Number(wheel.dataset.wheel) * 100}%)` }, { transform: "translateY(0)" }],
        { duration: 900 + i * 120, delay: i * 70, easing: "cubic-bezier(0.23, 1, 0.32, 1)", fill: "backwards" },
      ),
    )
    Promise.all(runs.map((r) => r.finished)).then(
      () => setRolling(false),
      () => {},
    )
    return () => runs.forEach((r) => r.cancel())
  }, [rolling])

  return (
    <span ref={ref} className={className}>
      {rolling ? (
        <>
          <span className="sr-only">{text}</span>
          <span aria-hidden>
            {text.split("").map((char, i) => {
              if (!/\d/.test(char)) return <span key={i}>{char}</span>
              // A low digit goes once round first, or a 0 or 1 would barely move.
              const steps = Number(char) + (Number(char) < 3 ? 10 : 0)
              return (
                <span key={i} className="inline-block overflow-hidden align-bottom">
                  <span data-wheel={steps} className="relative inline-block">
                    {Array.from({ length: steps }, (_, n) => (
                      <span key={n} className="absolute left-0" style={{ bottom: `${(steps - n) * 100}%` }}>
                        {n % 10}
                      </span>
                    ))}
                    {char}
                  </span>
                </span>
              )
            })}
          </span>
        </>
      ) : (
        text
      )}
    </span>
  )
}
