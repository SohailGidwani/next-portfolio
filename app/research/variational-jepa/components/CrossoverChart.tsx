"use client"

import { useEffect, useRef, useState } from "react"
import { useHydrationSafeReducedMotion } from "@/app/hooks/useHydrationSafeReducedMotion"
import { useSettledInView } from "@/app/hooks/useSettledInView"
import { MODEL_NAMES, TASKS, type Model, type Pair } from "../data"

type Vals = Record<Model | "unt", Pair> & { domain: readonly [number, number]; decimals: number }

const valsOf = (task: number, run: 0 | 1): Vals => {
  const t = TASKS[task]
  return { ...t.runs[run], unt: [t.untrained, t.untrained], domain: t.domain, decimals: t.decimals }
}

// Drawn back to front, so the standard model's line crosses over the others.
const SERIES: { key: Model | "unt"; color: string; width: number; dash?: string; hollow?: boolean }[] = [
  { key: "unt", color: "var(--muted)", width: 1.5, dash: "2 3" },
  { key: "vox", color: "var(--accent)", width: 2, dash: "5 3", hollow: true },
  { key: "emb", color: "var(--accent)", width: 2.5 },
  { key: "det", color: "var(--fg)", width: 2.5 },
]

type Layout = { W: number; H: number; x0: number; x1: number; top: number; bottom: number }
// Two drawings of the same state: one sized for phones, one for wider
// screens, so the labels stay readable at both instead of scaling to fit.
const WIDE: Layout = { W: 640, H: 300, x0: 190, x1: 470, top: 26, bottom: 258 }
const NARROW: Layout = { W: 330, H: 290, x0: 78, x1: 238, top: 26, bottom: 252 }

const ease = (t: number) => 1 - Math.pow(1 - t, 3)

/** Pushes labels apart until none sit closer than `gap`, keeping their order. */
function spread(ys: number[], gap: number) {
  const order = ys.map((y, i) => [y, i] as const).sort((a, b) => a[0] - b[0])
  const out = order.map(([y]) => y)
  for (let pass = 0; pass < 30; pass++) {
    for (let j = 1; j < out.length; j++) {
      if (out[j] - out[j - 1] < gap) {
        const mid = (out[j] + out[j - 1]) / 2
        out[j - 1] = mid - gap / 2
        out[j] = mid + gap / 2
      }
    }
  }
  const placed: number[] = []
  order.forEach(([, i], j) => (placed[i] = out[j]))
  return placed
}

function Chart({ g, vals, reveal, className }: { g: Layout; vals: Vals; reveal: number; className: string }) {
  // Not useId(): its server and browser values can differ here.
  const clip = `crossover-${g.W}-reveal`
  const [d0, d1] = vals.domain
  const Y = (v: number) => g.top + (1 - (v - d0) / (d1 - d0)) * (g.bottom - g.top)
  const fmt = (v: number) => v.toFixed(vals.decimals)
  const ends = [0, 1].map((side) => spread(SERIES.map((s) => Y(vals[s.key][side])), 15))

  return (
    <svg viewBox={`0 0 ${g.W} ${g.H}`} className={className} aria-hidden>
      <defs>
        <clipPath id={clip}>
          <rect x={0} y={0} height={g.H} width={g.x0 + (g.x1 - g.x0) * reveal + 8} />
        </clipPath>
      </defs>
      {[g.x0, g.x1].map((x) => (
        <line key={x} x1={x} x2={x} y1={g.top - 10} y2={g.bottom + 8} strokeWidth={1} style={{ stroke: "var(--border)" }} />
      ))}
      <text x={8} y={14} className="font-mono uppercase" style={{ fontSize: 11, letterSpacing: "0.08em", fill: "var(--muted)" }}>
        ↑ better
      </text>
      {[
        [g.x0, "25% of data"],
        [g.x1, "All of it"],
      ].map(([x, label]) => (
        <text
          key={label}
          x={x}
          y={g.H - 10}
          textAnchor="middle"
          className="font-mono uppercase"
          style={{ fontSize: 11, letterSpacing: "0.08em", fill: "var(--muted)" }}
        >
          {label}
        </text>
      ))}
      <g clipPath={`url(#${clip})`}>
        {SERIES.map((s) => {
          const [a, b] = vals[s.key]
          return (
            <g key={s.key}>
              <line
                x1={g.x0}
                y1={Y(a)}
                x2={g.x1}
                y2={Y(b)}
                strokeWidth={s.width}
                strokeDasharray={s.dash}
                strokeLinecap="round"
                style={{ stroke: s.color }}
              />
              {s.key !== "unt" &&
                [
                  [g.x0, a],
                  [g.x1, b],
                ].map(([x, v]) => (
                  <circle
                    key={x}
                    cx={x}
                    cy={Y(v)}
                    r={4.5}
                    strokeWidth={2}
                    style={{ stroke: s.color, fill: s.hollow ? "var(--bg)" : s.color }}
                  />
                ))}
            </g>
          )
        })}
      </g>
      {[0, 1].map((side) =>
        SERIES.map((s, i) => (
          <text
            key={`${side}-${s.key}`}
            x={side ? g.x1 + 14 : g.x0 - 14}
            y={ends[side][i]}
            textAnchor={side ? "start" : "end"}
            dominantBaseline="central"
            className="font-mono tabular-nums"
            style={{ fontSize: 12, fontWeight: 500, fill: s.color, opacity: side && reveal < 1 ? 0 : 1, transition: "opacity 250ms" }}
          >
            {fmt(vals[s.key][side])}
          </text>
        )),
      )}
    </svg>
  )
}

/**
 * The paper's crossover, from Table 2: each model is a line from 25% of the
 * pre-training data to all of it. The standard Neuro-JEPA starts lowest and
 * finishes on top, on every task and in both runs.
 *
 * The server sends the finished chart, so the numbers are in the HTML. Below
 * the fold it is held back and drawn left to right once the visitor stops on
 * it; switching task or run slides the lines to their new values.
 */
export default function CrossoverChart() {
  const ref = useRef<HTMLElement>(null)
  const reduced = useHydrationSafeReducedMotion()
  const settled = useSettledInView(ref, 0.35)

  const [task, setTask] = useState(0)
  const [run, setRun] = useState<0 | 1>(0)
  const [vals, setVals] = useState<Vals>(() => valsOf(0, 0))
  const [reveal, setReveal] = useState(1)
  const shown = useRef(vals)
  const frame = useRef(0)
  const played = useRef(false)

  // Off screen at mount: hold the lines back so the first view can draw them.
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return
    const box = ref.current?.getBoundingClientRect()
    if (box && box.top > window.innerHeight) setReveal(0)
  }, [])

  useEffect(() => {
    if (!settled || played.current || reveal === 1) return
    played.current = true
    const start = performance.now()
    const step = (now: number) => {
      const k = ease(Math.min(1, (now - start) / 1100))
      setReveal(k)
      if (k < 1) frame.current = requestAnimationFrame(step)
    }
    frame.current = requestAnimationFrame(step)
  }, [settled, reveal])

  useEffect(() => () => cancelAnimationFrame(frame.current), [])

  const show = (nextTask: number, nextRun: 0 | 1) => {
    setTask(nextTask)
    setRun(nextRun)
    cancelAnimationFrame(frame.current)
    played.current = true
    setReveal(1)
    const to = valsOf(nextTask, nextRun)
    if (reduced) {
      shown.current = to
      setVals(to)
      return
    }
    const from = shown.current
    const start = performance.now()
    const mix = (a: number, b: number, k: number) => a + (b - a) * k
    const step = (now: number) => {
      const k = ease(Math.min(1, (now - start) / 480))
      const pair = (key: Model | "unt"): Pair => [mix(from[key][0], to[key][0], k), mix(from[key][1], to[key][1], k)]
      const next: Vals =
        k < 1
          ? {
              det: pair("det"),
              emb: pair("emb"),
              vox: pair("vox"),
              unt: pair("unt"),
              domain: [mix(from.domain[0], to.domain[0], k), mix(from.domain[1], to.domain[1], k)],
              decimals: to.decimals,
            }
          : to
      shown.current = next
      setVals(next)
      if (k < 1) frame.current = requestAnimationFrame(step)
    }
    frame.current = requestAnimationFrame(step)
  }

  const current = valsOf(task, run)
  const said = (key: Model | "unt") => current[key].map((v) => v.toFixed(current.decimals)).join(" to ")

  return (
    <figure ref={ref} className="rounded border border-border bg-card/40 p-4 sm:p-5">
      <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
        <p className="font-mono text-xs uppercase tracking-[0.22em] text-accent">Frozen-probe scores</p>
        <p className="font-mono text-xs tracking-[0.1em] text-muted-foreground">Table 2 of the paper</p>
      </div>
      <p className="mt-4 font-display text-lg leading-snug tracking-tight text-foreground sm:text-xl">
        With a quarter of the data, the variational models lead. With all of it, the standard one overtakes them.
      </p>

      <div
        role="img"
        aria-label={`${TASKS[task].tab}, run ${run + 1}, from 25% to all of the pre-training data: standard Neuro-JEPA ${said("det")}, variational predicting embeddings ${said("emb")}, variational rebuilding voxels ${said("vox")}, untrained ${current.unt[0].toFixed(current.decimals)}.`}
        className="mt-4 overflow-hidden rounded border border-border bg-background"
      >
        <Chart g={WIDE} vals={vals} reveal={reveal} className="hidden w-full md:block" />
        <Chart g={NARROW} vals={vals} reveal={reveal} className="mx-auto block w-full max-w-[420px] md:hidden" />
        <ul className="flex flex-wrap gap-x-[18px] gap-y-2 border-t border-border px-3.5 py-3 font-mono text-xs text-muted-foreground">
          {SERIES.slice()
            .reverse()
            .map((s) => (
              <li key={s.key} className="flex items-center gap-2">
                <svg viewBox="0 0 26 8" className="h-2 w-[26px]" aria-hidden>
                  <line x1="1" y1="4" x2="25" y2="4" strokeWidth={s.width} strokeDasharray={s.dash} style={{ stroke: s.color }} />
                </svg>
                {MODEL_NAMES[s.key === "unt" ? "untrained" : s.key]}
              </li>
            ))}
        </ul>
      </div>

      <div className="mt-4 flex flex-wrap items-center gap-2 font-mono text-xs uppercase tracking-[0.12em]">
        <div role="group" aria-label="Task" className="flex flex-wrap gap-2">
          {TASKS.map((t, i) => (
            <button
              key={t.id}
              type="button"
              aria-pressed={task === i}
              onClick={() => show(i, run)}
              className={`flex h-11 items-center rounded border px-3 uppercase transition-[color,background-color,border-color,transform] duration-150 [transition-timing-function:var(--ease-out-soft)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-background active:scale-[0.97] ${
                task === i ? "border-accent bg-accent/10 text-foreground" : "border-border text-muted-foreground hover:text-foreground"
              }`}
            >
              {t.tab}
            </button>
          ))}
        </div>
        <div role="group" aria-label="Pre-training run" className="ml-auto flex overflow-hidden rounded border border-border">
          {([0, 1] as const).map((r) => (
            <button
              key={r}
              type="button"
              aria-pressed={run === r}
              onClick={() => show(task, r)}
              className={`flex h-[42px] items-center px-3 uppercase transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-accent ${
                run === r ? "bg-foreground text-background" : "text-muted-foreground hover:text-foreground"
              }`}
            >
              Run {r + 1}
            </button>
          ))}
        </div>
      </div>

      <p aria-live="polite" className="mt-4 min-h-[3lh] border-t border-border pt-4 text-sm leading-relaxed text-foreground sm:min-h-[2lh]">
        {TASKS[task].live}
      </p>
      <figcaption className="mt-2 text-xs leading-relaxed text-muted-foreground">
        The paper also tests half the data and gives confidence intervals for every gap.
      </figcaption>
    </figure>
  )
}
