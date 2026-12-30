"use client"

import { useEffect, useRef, useState } from "react"
import { useHydrationSafeReducedMotion } from "@/app/hooks/useHydrationSafeReducedMotion"
import { useSettledInView } from "@/app/hooks/useSettledInView"
import { WIDTH } from "../data"

// Two made-up scores 0.02 apart. The error bars are the part from the paper:
// one standard deviation, picked inside its measured ranges for each setting.
const A = 0.8
const B = 0.78
const BARS = {
  frozen: { half: 0.005, label: "Frozen encoder" },
  scratch: { half: 0.05, label: "Trained from scratch" },
} as const
type Mode = keyof typeof BARS

const LO = 0.7
const HI = 0.9

type Layout = { W: number; H: number; x0: number; x1: number; rows: [number, number]; axis: number }
const WIDE: Layout = { W: 600, H: 156, x0: 150, x1: 570, rows: [44, 92], axis: 128 }
const NARROW: Layout = { W: 330, H: 156, x0: 96, x1: 316, rows: [44, 92], axis: 128 }

const ease = (t: number) => 1 - Math.pow(1 - t, 3)

function Plot({ g, half, className }: { g: Layout; half: number; className: string }) {
  const X = (v: number) => g.x0 + ((v - LO) / (HI - LO)) * (g.x1 - g.x0)
  const overlap: [number, number] = [Math.max(A - half, B - half), Math.min(A + half, B + half)]
  const models: [string, number, string][] = [
    ["Model A", A, "var(--accent)"],
    ["Model B", B, "var(--fg)"],
  ]
  return (
    <svg viewBox={`0 0 ${g.W} ${g.H}`} className={className} aria-hidden>
      {overlap[1] > overlap[0] && (
        <rect
          x={X(overlap[0])}
          y={g.rows[0] - 14}
          width={X(overlap[1]) - X(overlap[0])}
          height={g.rows[1] - g.rows[0] + 28}
          rx={3}
          style={{ fill: "var(--fg)", opacity: 0.07 }}
        />
      )}
      <line x1={g.x0} x2={g.x1} y1={g.axis} y2={g.axis} strokeWidth={1} style={{ stroke: "var(--border)" }} />
      {[0.7, 0.75, 0.8, 0.85, 0.9].map((t) => (
        <g key={t}>
          <line x1={X(t)} x2={X(t)} y1={g.axis} y2={g.axis + 4} strokeWidth={1} style={{ stroke: "var(--border)" }} />
          <text x={X(t)} y={g.axis + 18} textAnchor="middle" className="font-mono" style={{ fontSize: 11, fill: "var(--muted)" }}>
            {t.toFixed(2)}
          </text>
        </g>
      ))}
      <text x={8} y={g.axis + 18} className="font-mono uppercase" style={{ fontSize: 11, letterSpacing: "0.08em", fill: "var(--muted)" }}>
        AUROC
      </text>
      {models.map(([name, v, color], i) => {
        const y = g.rows[i]
        return (
          <g key={name}>
            <text x={8} y={y} dominantBaseline="central" style={{ fontSize: 13, fill: "var(--fg)" }}>
              {name}
            </text>
            <text x={8} y={y + 16} dominantBaseline="central" className="font-mono" style={{ fontSize: 11, fill: "var(--muted)" }}>
              {v.toFixed(2)}
            </text>
            <line x1={X(v - half)} x2={X(v + half)} y1={y} y2={y} strokeWidth={2} style={{ stroke: color }} />
            {[v - half, v + half].map((e) => (
              <line key={e} x1={X(e)} x2={X(e)} y1={y - 7} y2={y + 7} strokeWidth={2} style={{ stroke: color }} />
            ))}
            <circle cx={X(v)} cy={y} r={5} style={{ fill: color }} />
          </g>
        )
      })}
    </svg>
  )
}

/**
 * Why the width of the cone matters, before any result: two scores 0.02
 * apart look like a clear win with frozen-encoder error bars and a coin toss
 * with from-scratch ones. The scores are invented; the bar sizes sit inside
 * the paper's measured ranges. Shows the frozen case first, then switches
 * once the visitor stops on it.
 */
export default function IsItReal() {
  const ref = useRef<HTMLElement>(null)
  const reduced = useHydrationSafeReducedMotion()
  const settled = useSettledInView(ref, 0.4)
  const [mode, setMode] = useState<Mode>("frozen")
  const [half, setHalf] = useState<number>(BARS.frozen.half)
  const shown = useRef<number>(BARS.frozen.half)
  const frame = useRef(0)
  const timer = useRef(0)
  const played = useRef(false)

  const go = (next: Mode, animate: boolean) => {
    setMode(next)
    cancelAnimationFrame(frame.current)
    const to = BARS[next].half
    if (!animate) {
      shown.current = to
      setHalf(to)
      return
    }
    const from = shown.current
    const start = performance.now()
    const step = (now: number) => {
      const k = ease(Math.min(1, (now - start) / 700))
      shown.current = from + (to - from) * k
      setHalf(shown.current)
      if (k < 1) frame.current = requestAnimationFrame(step)
    }
    frame.current = requestAnimationFrame(step)
  }

  useEffect(() => {
    if (!settled || played.current) return
    played.current = true
    if (reduced) return
    timer.current = window.setTimeout(() => go("scratch", true), 1100)
  }, [settled, reduced])

  useEffect(
    () => () => {
      cancelAnimationFrame(frame.current)
      window.clearTimeout(timer.current)
    },
    [],
  )

  const verdict =
    mode === "frozen"
      ? "With frozen-encoder error bars of about ±0.005, the two bars sit far apart. The 0.02 gap is clearly real."
      : "With from-scratch error bars of about ±0.05, the bars overlap almost completely. The same 0.02 gap could be chance."

  return (
    <figure ref={ref} className="rounded border border-border bg-card/40 p-4 sm:p-5">
      <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
        <p className="font-mono text-xs uppercase tracking-[0.22em] text-accent">Is the difference real?</p>
        <p className="font-mono text-xs tracking-[0.1em] text-muted-foreground">Illustration</p>
      </div>
      <p className="mt-4 font-display text-lg leading-snug tracking-tight text-foreground sm:text-xl">
        The same two scores can be a clear win or a coin toss. It depends on the error bars.
      </p>

      <div
        role="img"
        aria-label={`Model A scores 0.80 and model B 0.78, each with error bars of plus or minus ${BARS[mode].half} AUROC (${BARS[mode].label.toLowerCase()}).`}
        className="mt-4 overflow-hidden rounded border border-border bg-background py-2"
      >
        <Plot g={WIDE} half={half} className="hidden w-full md:block" />
        <Plot g={NARROW} half={half} className="mx-auto block w-full max-w-[440px] md:hidden" />
      </div>

      <div role="group" aria-label="Error bars from" className="mt-4 flex flex-wrap gap-2 font-mono text-xs uppercase tracking-[0.12em]">
        {(Object.keys(BARS) as Mode[]).map((m) => (
          <button
            key={m}
            type="button"
            aria-pressed={mode === m}
            onClick={() => {
              played.current = true
              window.clearTimeout(timer.current)
              go(m, !reduced)
            }}
            className={`flex h-11 items-center rounded border px-3 uppercase transition-[color,background-color,border-color,transform] duration-150 [transition-timing-function:var(--ease-out-soft)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-background active:scale-[0.97] ${
              mode === m ? "border-accent bg-accent/10 text-foreground" : "border-border text-muted-foreground hover:text-foreground"
            }`}
          >
            {BARS[m].label}
          </button>
        ))}
      </div>

      <p aria-live="polite" className="mt-4 min-h-[3lh] border-t border-border pt-4 text-sm leading-relaxed text-foreground sm:min-h-[2lh]">
        {verdict}
      </p>
      <figcaption className="mt-2 text-xs leading-relaxed text-muted-foreground">
        The scores are made up. The bars are one standard deviation, inside the paper&apos;s measured ranges:{" "}
        {WIDTH.frozen[0]}–{WIDTH.frozen[1]} AUROC frozen, {WIDTH.scratch[0]}–{WIDTH.scratch[1]} from scratch.
      </figcaption>
    </figure>
  )
}
