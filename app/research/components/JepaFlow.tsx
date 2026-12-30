"use client"

import { useEffect, useRef, useState } from "react"
import { useReducedMotion } from "framer-motion"
import { useHydrationSafeReducedMotion } from "@/app/hooks/useHydrationSafeReducedMotion"
import { useSettledInView } from "@/app/hooks/useSettledInView"

// The JEPA idea at card size, the same story as the paper page's step-through
// figure: hide a block of the scan, encode the rest, predict the hidden
// block's embeddings, and match them against a target encoder's. Labels live
// in the drawing, so there is no legend.

const PITCH = 7.5
const SIZE = 6
const COLS = 12
const ROWS = 14
const FISSURE = 3
const SX = 0
const SY = 16
const TARGET = { c0: 7, c1: 10, r0: 3, r1: 5 }
const px = (c: number) => SX + c * PITCH + (c >= COLS / 2 ? FISSURE : 0)
const py = (r: number) => SY + r * PITCH
const PATCHES = (() => {
  const out: { c: number; r: number; hidden: boolean }[] = []
  for (let r = 0; r < ROWS; r++) {
    for (let c = 0; c < COLS; c++) {
      const nx = (c + 0.5 - COLS / 2) / (COLS / 2)
      const ny = (r + 0.5 - ROWS / 2) / (ROWS / 2)
      const inside = nx * nx * (1 + 0.2 * -ny) + ny * ny <= 1.04
      const notch = (r === 0 || r === ROWS - 1) && (c === COLS / 2 - 1 || c === COLS / 2)
      if (!inside || notch) continue
      out.push({ c, r, hidden: c >= TARGET.c0 && c <= TARGET.c1 && r >= TARGET.r0 && r <= TARGET.r1 })
    }
  }
  return out
})()
const HOLE = {
  x: px(TARGET.c0) - 1.5,
  y: py(TARGET.r0) - 1.5,
  w: px(TARGET.c1) + SIZE - px(TARGET.c0) + 3,
  h: py(TARGET.r1) + SIZE - py(TARGET.r0) + 3,
}

const W = 236
const H = 132
const PHASES = ["idle", "hidden", "encoded", "predicted", "matched"] as const
type Phase = (typeof PHASES)[number]

const EASE = "cubic-bezier(0.25, 1, 0.5, 1)"

function Label({ x, y, w, text, on, accent, animate }: { x: number; y: number; w: number; text: string; on: boolean; accent?: boolean; animate: boolean }) {
  return (
    <g style={{ opacity: on ? 1 : 0, transition: animate ? `opacity 280ms ${EASE}` : "none" }}>
      <rect
        x={x}
        y={y}
        width={w}
        height={20}
        rx={3}
        strokeWidth={1}
        style={{
          fill: accent ? "color-mix(in oklab, var(--accent) 12%, var(--bg))" : "var(--card)",
          stroke: accent ? "var(--accent)" : "var(--border)",
        }}
      />
      <text x={x + w / 2} y={y + 13.5} textAnchor="middle" className="font-mono" style={{ fontSize: 9.5, fill: "var(--fg)" }}>
        {text}
      </text>
    </g>
  )
}

function Line({ d, on, animate, delay = 0, accent }: { d: string; on: boolean; animate: boolean; delay?: number; accent?: boolean }) {
  return (
    <path
      d={d}
      fill="none"
      pathLength={1}
      strokeDasharray="1"
      strokeWidth={1.25}
      style={{
        stroke: accent ? "var(--accent)" : "var(--muted)",
        strokeDashoffset: on ? 0 : 1,
        transition: animate ? `stroke-dashoffset 360ms ${EASE} ${delay}ms` : "none",
      }}
    />
  )
}

function Squares({ x, y, kind, on, animate, delay = 0 }: { x: number; y: number; kind: "predicted" | "target"; on: boolean; animate: boolean; delay?: number }) {
  return (
    <g style={{ opacity: on ? 1 : 0, transition: animate ? `opacity 240ms ${EASE} ${delay}ms` : "none" }}>
      {[0, 1, 2].map((i) => (
        <rect
          key={i}
          x={x + i * 11}
          y={y}
          width={8}
          height={8}
          rx={1.5}
          strokeWidth={1.25}
          style={kind === "predicted" ? { fill: "var(--accent)" } : { fill: "none", stroke: "var(--fg)" }}
        />
      ))}
    </g>
  )
}

/**
 * For the research cards. Plays once the visitor has stopped on it, and again
 * whenever `replay` changes.
 */
export default function JepaFlow({ replay }: { replay: number }) {
  const ref = useRef<HTMLDivElement>(null)
  const inView = useSettledInView(ref)
  const reduce = useReducedMotion() ?? false
  // Always idle on first render: the reduced-motion preference is unknown on
  // the server, so choosing the settled phase here would break hydration.
  const [phase, setPhase] = useState<Phase>("idle")

  useEffect(() => {
    if (reduce) {
      setPhase("matched")
      return
    }
    if (!inView) return
    setPhase("idle")
    const timers = (["hidden", "encoded", "predicted", "matched"] as const).map((p, i) =>
      window.setTimeout(() => setPhase(p), 250 + i * 650),
    )
    return () => timers.forEach((t) => window.clearTimeout(t))
  }, [inView, replay, reduce])

  const at = (p: Phase) => PHASES.indexOf(phase) >= PHASES.indexOf(p)
  // Inline styles must match the server, which cannot know the setting.
  const animate = !useHydrationSafeReducedMotion()

  return (
    <div ref={ref} className="flex items-center gap-4 sm:flex-col sm:items-start sm:gap-3">
      <svg
        viewBox={`-2 0 ${W + 4} ${H}`}
        role="img"
        aria-label="How a JEPA learns: a block of a brain scan is hidden. An encoder reads the visible patches and a predictor guesses the hidden block's embeddings, which are matched against the embeddings a target encoder makes of the hidden block."
        className="w-52 shrink-0"
      >
        {PATCHES.map((p) => (
          <rect
            key={`${p.c}-${p.r}`}
            x={px(p.c)}
            y={py(p.r)}
            width={SIZE}
            height={SIZE}
            rx={1}
            style={{
              fill: "var(--muted)",
              opacity: p.hidden && at("hidden") ? 0.08 : 0.4,
              transition: animate ? "opacity 200ms ease" : "none",
            }}
          />
        ))}
        <rect
          x={HOLE.x}
          y={HOLE.y}
          width={HOLE.w}
          height={HOLE.h}
          rx={2}
          fill="none"
          strokeWidth={1}
          strokeDasharray="2.5 2"
          style={{ stroke: "var(--accent)", opacity: at("hidden") ? 1 : 0, transition: animate ? "opacity 200ms ease" : "none" }}
        />

        {/* Context lane: encoder, then predictor, then predicted embeddings. */}
        <Line d="M92,30 H106" on={at("encoded")} animate={animate} />
        <Label x={106} y={20} w={56} text="encoder" on={at("encoded")} animate={animate} />
        <Line d="M162,30 H170" on={at("predicted")} animate={animate} />
        <Label x={170} y={20} w={64} text="predictor" on={at("predicted")} accent animate={animate} />
        <Line d="M202,40 V50" on={at("predicted")} animate={animate} delay={120} />
        <Squares x={186} y={52} kind="predicted" on={at("predicted")} animate={animate} delay={200} />

        {/* Target lane: the hidden block through the slow-moving copy. */}
        <Line d={`M${HOLE.x + HOLE.w},${HOLE.y + HOLE.h - 4} C100,${HOLE.y + HOLE.h - 4} 96,110 106,110`} on={at("encoded")} animate={animate} accent />
        <Label x={106} y={100} w={64} text="target enc" on={at("encoded")} animate={animate} />
        <Line d="M170,110 H184" on={at("encoded")} animate={animate} delay={120} />
        <Squares x={186} y={106} kind="target" on={at("encoded")} animate={animate} delay={200} />

        {/* The match: a loss on embeddings, not pixels. */}
        <g style={{ opacity: at("matched") ? 1 : 0, transition: animate ? `opacity 280ms ${EASE}` : "none" }}>
          <line x1={202} x2={202} y1={63} y2={103} strokeWidth={1.25} strokeDasharray="3 2.5" style={{ stroke: "var(--accent)" }} />
          <circle cx={202} cy={83} r={7.5} strokeWidth={1.25} style={{ fill: "var(--bg)", stroke: "var(--accent)" }} />
          <text x={202} y={86.5} textAnchor="middle" className="font-mono" style={{ fontSize: 10, fontWeight: 700, fill: "var(--accent)" }}>
            ≈
          </text>
          <text x={192} y={86} textAnchor="end" className="font-mono" style={{ fontSize: 9.5, fill: "var(--muted)" }}>
            match
          </text>
        </g>
      </svg>
    </div>
  )
}
