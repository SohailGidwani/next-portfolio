"use client"

import { useEffect, useRef, useState } from "react"
import { motion, useReducedMotion } from "framer-motion"
import { useSettledInView } from "@/app/hooks/useSettledInView"

const EASE_OUT = [0.25, 1, 0.5, 1] as const // --ease-out-soft

// The confidence-cones paper in one picture, at true scale: the one-SD width
// of AUROC across training draws, frozen encoder against an encoder trained
// from scratch. Each bar shows the paper's measured range (Section 4.1): a
// solid core to the low end and a lighter run out to the high end.
const W = 176
const H = 112
const CX = W / 2
const PX = 1000 // drawing units per unit of AUROC, so 0.08 reaches 80 either side
const ROWS = [
  { key: "frozen", y: 34, low: 0.003, high: 0.008, color: "var(--accent)", label: "±0.003–0.008" },
  { key: "scratch", y: 78, low: 0.02, high: 0.08, color: "var(--fg)", label: "±0.02–0.08" },
] as const

type Phase = "idle" | "frozen" | "scratch"

/**
 * For the research card. Plays once the visitor has stopped on it, and again
 * whenever `replay` changes: the frozen band appears, then the from-scratch
 * band opens out to its full width around it.
 */
export default function ConeWidths({ replay }: { replay: number }) {
  const ref = useRef<HTMLDivElement>(null)
  const inView = useSettledInView(ref)
  const reduce = useReducedMotion() ?? false
  // Always idle on first render: the reduced-motion preference is unknown on
  // the server, so choosing the settled phase here would break hydration.
  const [phase, setPhase] = useState<Phase>("idle")

  useEffect(() => {
    if (reduce) {
      setPhase("scratch")
      return
    }
    if (!inView) return
    setPhase("idle")
    const timers = [window.setTimeout(() => setPhase("frozen"), 250), window.setTimeout(() => setPhase("scratch"), 900)]
    return () => timers.forEach((t) => window.clearTimeout(t))
  }, [inView, replay, reduce])

  const shown = (key: string) => phase === "scratch" || (phase === "frozen" && key === "frozen")

  return (
    <div ref={ref} className="flex items-center gap-4 sm:flex-col sm:items-start sm:gap-3">
      <svg
        viewBox={`0 0 ${W} ${H}`}
        role="img"
        aria-label="One standard deviation of AUROC across training draws: plus or minus 0.003 to 0.008 with a frozen encoder, plus or minus 0.02 to 0.08 when the encoder is trained from scratch."
        className="w-36 shrink-0 sm:w-44"
      >
        <line x1={CX} x2={CX} y1={14} y2={H - 14} strokeWidth={1} strokeDasharray="2 3" style={{ stroke: "var(--border)" }} />
        {ROWS.map((r) => (
          <g key={r.key}>
            <motion.g
              initial={false}
              animate={{ scaleX: shown(r.key) ? 1 : 0.02, opacity: shown(r.key) ? 1 : 0 }}
              transition={{ duration: r.key === "scratch" ? 0.6 : 0.3, ease: EASE_OUT }}
            >
              <rect x={CX - r.high * PX} y={r.y - 5} width={2 * r.high * PX} height={10} rx={2} style={{ fill: r.color, opacity: 0.25 }} />
              <rect x={CX - r.low * PX} y={r.y - 5} width={2 * r.low * PX} height={10} rx={2} style={{ fill: r.color }} />
            </motion.g>
            <circle cx={CX} cy={r.y} r={3} style={{ fill: "var(--bg)", stroke: r.color }} strokeWidth={1.5} />
            <motion.text
              x={CX}
              y={r.y + 19}
              textAnchor="middle"
              className="font-mono"
              style={{ fontSize: 10, fill: "var(--muted)" }}
              initial={false}
              animate={{ opacity: shown(r.key) ? 1 : 0 }}
              transition={{ duration: 0.25, delay: shown(r.key) ? 0.25 : 0 }}
            >
              {r.label}
            </motion.text>
          </g>
        ))}
      </svg>
      <ul aria-hidden className="space-y-1.5 font-mono text-[11px] uppercase tracking-[0.15em] text-muted-foreground">
        <li className="flex items-center gap-2">
          <span className="h-2.5 w-2.5 rounded-[2px] bg-accent" />
          Frozen
        </li>
        <li className="flex items-center gap-2">
          <span className="h-2.5 w-2.5 rounded-[2px] bg-foreground" />
          From scratch
        </li>
      </ul>
    </div>
  )
}
