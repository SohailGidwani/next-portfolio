"use client"

import { useEffect, useRef, useState } from "react"
import { useHydrationSafeReducedMotion } from "@/app/hooks/useHydrationSafeReducedMotion"
import { useSettledInView } from "@/app/hooks/useSettledInView"

type Bar = {
  label: string
  value: string
  /** 0..1 of the track. */
  fill: number
  ink?: boolean
  /** Always answering the most common class, as a tick on the track. */
  guess?: { at: number; value: string }
}

type Step = { tab: string; head: string; live: string; bars: Bar[]; goal?: boolean }

// Numbers from the final report: query swap run 026 (fixed edge order),
// supplied binding 033 confirmed in 034, ordered labels 040 (selected
// checkpoints, held-out strings of length 3 and 4).
const STEPS: Step[] = [
  {
    tab: "Question",
    head: "It ignored the question.",
    live: "We asked our first model about a different pair of nodes on the same graph, so the right answer changed. Its answer didn't.",
    bars: [
      { label: "Answer stayed the same", value: "391 / 400", fill: 391 / 400, ink: true },
      { label: "Both questions right", value: "0 / 400", fill: 0 },
    ],
  },
  {
    tab: "Matching",
    head: "Handing it the matching fixed one-edge lookup.",
    live: "A separate model, told which edges touch the two queried nodes and trained on one-edge puzzles only. Both questions right on every new graph. Trained on one- to four-edge puzzles together, the same design memorized again.",
    bars: [
      { label: "New graphs", value: "400 / 400", fill: 1 },
      { label: "Nodes renamed", value: "400 / 400", fill: 1 },
      { label: "Edges reshuffled", value: "400 / 400", fill: 1 },
    ],
  },
  {
    tab: "Combining",
    head: "Combining in order: S3 partly, Latin not at all.",
    live: "No graph here, just the path's labels in order. The only place the two rules split, the way the theory predicts. One seed, so it's a hint, not a finding.",
    goal: true,
    bars: [
      { label: "S3", value: "31.3%", fill: 0.313, guess: { at: 0.123, value: "12.3%" } },
      { label: "Latin", value: "16.3%", fill: 0.163, ink: true, guess: { at: 0.175, value: "17.5%" } },
    ],
  },
]

/**
 * Three of the thirteen experiments, one tab each: where a looped Transformer
 * broke on this task. Each tab is a different run, and the copy says so,
 * since the matching result comes from a separate one-edge model and the
 * combining result has no graph at all.
 *
 * Server-rendered on the first tab with its bars filled. Mounted off screen,
 * the bars empty and grow once the visitor stops with it in view.
 */
export default function NarrowingFigure() {
  const ref = useRef<HTMLElement>(null)
  const reduced = useHydrationSafeReducedMotion()
  const settled = useSettledInView(ref, 0.35)
  const [step, setStep] = useState(0)
  const [grown, setGrown] = useState(true)
  const [animating, setAnimating] = useState(false)
  const played = useRef(false)

  useEffect(() => {
    if (played.current || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return
    const box = ref.current?.getBoundingClientRect()
    if (box && box.top > window.innerHeight) setGrown(false)
  }, [])

  const grow = () => {
    setAnimating(false)
    setGrown(false)
    requestAnimationFrame(() =>
      requestAnimationFrame(() => {
        setAnimating(true)
        setGrown(true)
      }),
    )
  }

  useEffect(() => {
    if (!settled || played.current || grown) return
    played.current = true
    grow()
  }, [settled, grown])

  const current = STEPS[step]

  return (
    <figure ref={ref} className="rounded border border-border bg-card/40 p-4 sm:p-5">
      <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
        <p className="font-mono text-xs uppercase tracking-[0.22em] text-accent">Narrowing it down</p>
        <p className="font-mono text-xs tracking-[0.1em] text-muted-foreground">3 of 13 experiments</p>
      </div>
      <p className="mt-4 font-display text-lg leading-snug tracking-tight text-foreground sm:text-xl">{current.head}</p>

      <div className={`mt-4 grid gap-3.5 rounded border border-border bg-background px-3.5 pt-4 ${current.goal ? "pb-9" : "pb-4"}`}>
        {current.bars.map((bar, i) => (
          <div key={`${step}-${bar.label}`} className="grid gap-1.5">
            <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1 text-[13px] text-foreground">
              <span>{bar.label}</span>
              <span className="whitespace-nowrap font-mono">
                {bar.value}
                {bar.guess && <span className="text-muted-foreground"> vs {bar.guess.value} guessing</span>}
              </span>
            </div>
            <div className="relative h-2.5 rounded-[2px] bg-border/70">
              <div
                className={`absolute inset-y-0 left-0 w-full origin-left rounded-[2px] ${bar.ink ? "bg-foreground" : "bg-accent"}`}
                style={{
                  transform: `scaleX(${grown ? bar.fill : 0})`,
                  transition: animating && !reduced ? `transform 600ms cubic-bezier(0.25, 1, 0.5, 1) ${i * 90}ms` : "none",
                }}
              />
              {bar.guess && (
                <span
                  aria-hidden
                  className="absolute -bottom-[3px] -top-[3px] -ml-px w-0.5 rounded-[1px] bg-muted-foreground"
                  style={{ left: `${bar.guess.at * 100}%` }}
                />
              )}
              {current.goal && <span aria-hidden className="absolute -bottom-[3px] -top-[3px] left-[90%] border-l-[1.5px] border-dashed border-foreground" />}
              {current.goal && i === current.bars.length - 1 && (
                <>
                  <span aria-hidden className="absolute top-4 -translate-x-1/2 whitespace-nowrap font-mono text-[11px] text-muted-foreground" style={{ left: `${bar.guess!.at * 100}%` }}>
                    guessing
                  </span>
                  <span aria-hidden className="absolute left-[90%] top-4 -translate-x-1/2 whitespace-nowrap font-mono text-[11px] text-foreground">
                    90% goal
                  </span>
                </>
              )}
            </div>
          </div>
        ))}
      </div>

      <div role="group" aria-label="Experiments" className="mt-4 flex flex-wrap gap-2">
        {STEPS.map((s, i) => (
          <button
            key={s.tab}
            type="button"
            aria-pressed={step === i}
            onClick={() => {
              played.current = true
              setStep(i)
              if (!reduced) grow()
            }}
            className={`flex h-11 items-center gap-2 rounded border px-3 font-mono text-xs uppercase tracking-[0.12em] transition-[color,background-color,border-color,transform] duration-150 [transition-timing-function:var(--ease-out-soft)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-background active:scale-[0.97] ${
              step === i ? "border-accent bg-accent/10 text-foreground" : "border-border text-muted-foreground hover:text-foreground"
            }`}
          >
            <span className="text-accent">{i + 1}</span>
            {s.tab}
          </button>
        ))}
      </div>

      <p aria-live="polite" className="mt-4 min-h-[3lh] border-t border-border pt-4 text-sm leading-relaxed text-foreground sm:min-h-[2lh]">
        {current.live}
      </p>
      <figcaption className="mt-2 text-xs leading-relaxed text-muted-foreground">
        Each step is a different run. The full list is in the report.
      </figcaption>
    </figure>
  )
}
