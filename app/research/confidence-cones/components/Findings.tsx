"use client"

import { useEffect, useRef, useState, type ReactNode } from "react"
import { useHydrationSafeReducedMotion } from "@/app/hooks/useHydrationSafeReducedMotion"
import { useSettledInView } from "@/app/hooks/useSettledInView"
import { EXPONENT, RANDOMNESS, RANK_FIT, SIZES, STARTS, WIDER, WIDTH } from "../data"

const EASE = "cubic-bezier(0.25, 1, 0.5, 1)"

/** A horizontal bar or range on a 0..max track, grown in from the left when `on`. */
function Track({
  from = 0,
  to,
  max,
  on,
  delay,
  tone,
  animate,
}: {
  from?: number
  to: number
  max: number
  on: boolean
  delay: number
  tone: "accent" | "ink" | "muted"
  animate: boolean
}) {
  const color = tone === "accent" ? "bg-accent" : tone === "ink" ? "bg-foreground" : "bg-muted-foreground"
  return (
    <div className="relative h-3 rounded-[2px] bg-border/70">
      <div
        className={`absolute inset-y-0 rounded-[2px] ${color}`}
        style={{
          left: `${(from / max) * 100}%`,
          width: `${((to - from) / max) * 100}%`,
          transformOrigin: "left",
          transform: on ? "scaleX(1)" : "scaleX(0)",
          transition: animate ? `transform 600ms ${EASE} ${delay}ms` : "none",
        }}
      />
    </div>
  )
}

function Row({ label, sub, value, children }: { label: string; sub?: string; value: string; children: ReactNode }) {
  return (
    <div className="grid gap-1.5">
      <div className="flex flex-wrap items-baseline justify-between gap-x-3 text-[13px]">
        <span className="text-foreground">
          {label}
          {sub ? <span className="text-muted-foreground"> · {sub}</span> : null}
        </span>
        <span className="font-mono tabular-nums text-foreground">{value}</span>
      </div>
      {children}
    </div>
  )
}

const rel = (n: number, b: number) => Math.pow(n / SIZES[0], b)
/** Typographic minus, so exponents read the same as in the paper. */
const minus = (v: number, digits?: number) => (digits ? v.toFixed(digits) : String(v)).replace("-", "−")

/** Fitted narrowing rates, set equal at 50 subjects. Two drawings so the labels stay readable. */
function Narrowing({ wide, on, animate }: { wide: boolean; on: boolean; animate: boolean }) {
  const g = wide ? { W: 600, H: 230, x0: 64, x1: 440, top: 18, bottom: 190 } : { W: 330, H: 230, x0: 44, x1: 236, top: 18, bottom: 190 }
  const X = (n: number) => g.x0 + (Math.log(n / SIZES[0]) / Math.log(SIZES[SIZES.length - 1] / SIZES[0])) * (g.x1 - g.x0)
  const Y = (v: number) => g.top + (1 - (v - 0.2) / 0.8) * (g.bottom - g.top)
  const line = (b: number) => SIZES.map((n, i) => `${i ? "L" : "M"}${X(n).toFixed(1)},${Y(rel(n, b)).toFixed(1)}`).join(" ")
  const band =
    SIZES.map((n, i) => `${i ? "L" : "M"}${X(n).toFixed(1)},${Y(rel(n, EXPONENT.high)).toFixed(1)}`).join(" ") +
    " " +
    [...SIZES]
      .reverse()
      .map((n) => `L${X(n).toFixed(1)},${Y(rel(n, EXPONENT.low)).toFixed(1)}`)
      .join(" ") +
    " Z"
  const end = SIZES[SIZES.length - 1]
  return (
    <svg viewBox={`0 0 ${g.W} ${g.H}`} className={wide ? "hidden w-full md:block" : "mx-auto block w-full max-w-[440px] md:hidden"} aria-hidden>
      {[1, 0.75, 0.5, 0.25].map((v) => (
        <g key={v}>
          <line x1={g.x0} x2={g.x1} y1={Y(v)} y2={Y(v)} strokeWidth={1} style={{ stroke: "var(--border)" }} />
          <text x={g.x0 - 8} y={Y(v)} textAnchor="end" dominantBaseline="central" className="font-mono" style={{ fontSize: 11, fill: "var(--muted)" }}>
            {v.toFixed(2)}
          </text>
        </g>
      ))}
      {SIZES.map((n) => (
        <text key={n} x={X(n)} y={g.bottom + 22} textAnchor="middle" className="font-mono" style={{ fontSize: 11, fill: "var(--muted)" }}>
          {n}
        </text>
      ))}
      <path d={band} style={{ fill: "var(--accent)", opacity: on ? 0.15 : 0, transition: animate ? "opacity 400ms 500ms" : "none" }} />
      <path
        d={line(EXPONENT.sampling)}
        fill="none"
        strokeWidth={2}
        strokeDasharray="5 4"
        style={{ stroke: "var(--muted)", opacity: on ? 1 : 0, transition: animate ? "opacity 400ms" : "none" }}
      />
      {/* pathLength normalises the dash, so one offset draws the whole line. */}
      <path
        d={line(EXPONENT.fit)}
        fill="none"
        strokeWidth={2.5}
        strokeLinecap="round"
        pathLength={1}
        strokeDasharray="1"
        style={{ stroke: "var(--accent)", strokeDashoffset: on ? 0 : 1, transition: animate ? `stroke-dashoffset 900ms ${EASE} 200ms` : "none" }}
      />
      <g style={{ opacity: on ? 1 : 0, transition: animate ? "opacity 300ms 700ms" : "none" }}>
        <text x={X(end) + 10} y={Y(rel(end, EXPONENT.fit))} dominantBaseline="central" className="font-mono" style={{ fontSize: 12, fill: "var(--accent)" }}>
          {wide ? "measured, −0.314" : "−0.314"}
        </text>
        <text x={X(end) + 10} y={Y(rel(end, EXPONENT.sampling))} dominantBaseline="central" className="font-mono" style={{ fontSize: 12, fill: "var(--muted)" }}>
          {wide ? "sampling alone, −0.5" : "−0.5"}
        </text>
      </g>
    </svg>
  )
}

type Tab = { id: string; tab: string; source: string; head: string; live: string; body: (on: boolean, animate: boolean) => ReactNode }

const TABS: Tab[] = [
  {
    id: "wider",
    tab: "Width",
    source: "Section 4.1",
    head: `From scratch, the band was ${WIDER.low} to ${WIDER.high} times wider at every training size.`,
    live: "One standard deviation of AUROC across 50 training draws, for training sizes from 50 to 800. Every paired comparison was significant (p < 10⁻¹⁶).",
    body: (on, animate) => (
      <div className="grid gap-5">
        <Row label="Frozen encoder" value={`±${WIDTH.frozen[0]}–${WIDTH.frozen[1]}`}>
          <Track from={WIDTH.frozen[0]} to={WIDTH.frozen[1]} max={0.09} on={on} delay={0} tone="accent" animate={animate} />
        </Row>
        <Row label="Trained from scratch" value={`±${WIDTH.scratch[0]}–${WIDTH.scratch[1]}`}>
          <Track from={WIDTH.scratch[0]} to={WIDTH.scratch[1]} max={0.09} on={on} delay={150} tone="ink" animate={animate} />
        </Row>
        <div className="flex justify-between font-mono text-[11px] text-muted-foreground">
          {[0, 0.03, 0.06, 0.09].map((t) => (
            <span key={t}>{t.toFixed(2)}</span>
          ))}
        </div>
      </div>
    ),
  },
  {
    id: "start",
    tab: "Starting point",
    source: "Figure 3",
    head: "Retraining from pretrained weights kept the band narrow. Random starting weights widened it about tenfold.",
    live: "Band width compared with a frozen encoder. How much of the model is retrained barely matters; where it starts does.",
    body: (on, animate) => (
      <div className="grid gap-4">
        {STARTS.map((s, i) => (
          <Row key={s.label} label={s.label} sub={s.detail} value={i === 0 ? "1×" : `${s.times.toFixed(1)}×`}>
            <Track to={s.times} max={11} on={on} delay={i * 140} tone={s.pretrained ? "accent" : "ink"} animate={animate} />
          </Row>
        ))}
      </div>
    ),
  },
  {
    id: "narrowing",
    tab: "More data",
    source: "Figure 4",
    head: "More data narrows the from-scratch band more slowly than sampling theory predicts.",
    live: `Width shrinks as N to the power ${minus(EXPONENT.fit)} (95% CI ${minus(EXPONENT.low, 3)} to ${minus(EXPONENT.high, 3)}), against ${minus(EXPONENT.sampling)} for sampling alone. Lines show the fitted rates relative to 50 subjects; the shading is the confidence interval.`,
    body: (on, animate) => (
      <div>
        <Narrowing wide on={on} animate={animate} />
        <Narrowing wide={false} on={on} animate={animate} />
        <p className="mt-1 text-center font-mono text-[11px] uppercase tracking-[0.12em] text-muted-foreground">Training subjects</p>
      </div>
    ),
  },
  {
    id: "randomness",
    tab: "Randomness",
    source: "Figure 5",
    head: "Up to half the from-scratch spread is training randomness, which more data can't remove.",
    live: "Same training sample, 15 training seeds: the share of from-scratch variance that comes from initialization, data order and dropout.",
    body: (on, animate) => (
      <div className="grid gap-4">
        {RANDOMNESS.map((r, i) => (
          <Row key={r.arch} label={r.arch} value={`${r.share}%`}>
            <Track to={r.share} max={100} on={on} delay={i * 140} tone="ink" animate={animate} />
          </Row>
        ))}
      </div>
    ),
  },
  {
    id: "rank",
    tab: "Spectral rank",
    source: "Figure 7",
    head: `Across ${RANK_FIT.encoders} encoders, the frozen band's width followed the covariance-entropy rank.`,
    live: `Correlation with frozen-cone width at each training size. The encoders were built so the two ranks disagree (Spearman ${RANK_FIT.spearmanBuilt}, down from ${RANK_FIT.spearmanBase.toFixed(2)}), and the result held in all five leave-one-family-out checks.`,
    body: (on, animate) => (
      <div className="grid gap-5">
        <Row label="Covariance-entropy rank" value={`|r| ${RANK_FIT.entropy[0]}–${RANK_FIT.entropy[1]}`}>
          <Track to={RANK_FIT.entropy[1]} max={1} on={on} delay={0} tone="accent" animate={animate} />
        </Row>
        <Row label="SNR participation ratio" value={`|r| ${RANK_FIT.participation[0]}–${RANK_FIT.participation[1]}`}>
          <Track to={RANK_FIT.participation[1]} max={1} on={on} delay={150} tone="muted" animate={animate} />
        </Row>
      </div>
    ),
  },
]

/**
 * The paper's results, one tab each, every chart drawn from a number the
 * manuscript states. The server sends the first tab filled in; below the fold
 * its bars start empty and grow once the visitor stops on it, and each tab
 * grows its own bars when chosen.
 */
export default function Findings() {
  const ref = useRef<HTMLElement>(null)
  const reduced = useHydrationSafeReducedMotion()
  const settled = useSettledInView(ref, 0.35)
  const [tab, setTab] = useState(0)
  const [on, setOn] = useState(true)
  const [animate, setAnimate] = useState(false)
  const played = useRef(false)

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return
    const box = ref.current?.getBoundingClientRect()
    if (box && box.top > window.innerHeight) setOn(false)
  }, [])

  const grow = () => {
    setAnimate(false)
    setOn(false)
    requestAnimationFrame(() =>
      requestAnimationFrame(() => {
        setAnimate(true)
        setOn(true)
      }),
    )
  }

  useEffect(() => {
    if (!settled || played.current || on) return
    played.current = true
    grow()
  }, [settled, on])

  const current = TABS[tab]

  return (
    <figure ref={ref} className="rounded border border-border bg-card/40 p-4 sm:p-5">
      <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
        <p className="font-mono text-xs uppercase tracking-[0.22em] text-accent">What we found</p>
        <p className="font-mono text-xs tracking-[0.1em] text-muted-foreground">{current.source} of the paper</p>
      </div>
      <p className="mt-4 min-h-[2lh] font-display text-lg leading-snug tracking-tight text-foreground sm:text-xl">{current.head}</p>

      <div className="mt-4 rounded border border-border bg-background px-3.5 py-4">{current.body(on, animate && !reduced)}</div>

      <div role="group" aria-label="Findings" className="mt-4 flex flex-wrap gap-2 font-mono text-xs uppercase tracking-[0.12em]">
        {TABS.map((t, i) => (
          <button
            key={t.id}
            type="button"
            aria-pressed={tab === i}
            onClick={() => {
              played.current = true
              setTab(i)
              if (!reduced) grow()
            }}
            className={`flex h-11 items-center gap-2 rounded border px-3 uppercase transition-[color,background-color,border-color,transform] duration-150 [transition-timing-function:var(--ease-out-soft)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-background active:scale-[0.97] ${
              tab === i ? "border-accent bg-accent/10 text-foreground" : "border-border text-muted-foreground hover:text-foreground"
            }`}
          >
            <span className="text-accent">{i + 1}</span>
            {t.tab}
          </button>
        ))}
      </div>

      <p aria-live="polite" className="mt-4 min-h-[3lh] border-t border-border pt-4 text-sm leading-relaxed text-foreground sm:min-h-[2lh]">
        {current.live}
      </p>
    </figure>
  )
}
