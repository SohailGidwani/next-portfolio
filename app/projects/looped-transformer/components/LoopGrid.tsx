"use client"

import { useEffect, useRef, useState } from "react"
import { useHydrationSafeReducedMotion } from "@/app/hooks/useHydrationSafeReducedMotion"
import { useSettledInView } from "@/app/hooks/useSettledInView"
import { LOOP_ROWS, SCORED_LOOP, type LoopRow } from "../data"

const LOOPS = 16
const STAGGER_MS = 110

function Row({ row, shown, playing }: { row: LoopRow; shown: boolean; playing: boolean }) {
  return (
    <div className="grid grid-cols-1 gap-1.5 sm:grid-cols-[190px_minmax(0,1fr)_64px] sm:items-center sm:gap-3">
      <div className="flex justify-between gap-2 text-[13px] text-foreground sm:contents">
        <span>{row.name}</span>
        <span className="font-mono text-xs text-muted-foreground sm:order-3 sm:text-right">answer {row.gold}</span>
      </div>
      <div className="grid grid-cols-[repeat(16,minmax(0,1fr))] gap-0.5 font-mono text-[11px] sm:gap-[3px]">
        {row.byLoop.map((answer, i) => {
          const right = answer === row.gold
          return (
            <span
              key={i}
              aria-hidden
              className={`grid aspect-square min-w-0 place-items-center rounded-[3px] border transition-[opacity,transform] duration-200 [transition-timing-function:var(--ease-out-soft)] motion-reduce:transition-none ${
                right ? "border-transparent bg-accent text-on-accent" : "border-muted-foreground/50 text-muted-foreground"
              } ${i + 1 === SCORED_LOOP ? "shadow-[0_0_0_2px_var(--bg),0_0_0_3px_var(--fg)]" : ""} ${
                shown ? "scale-100 opacity-100" : "scale-[0.7] opacity-0"
              }`}
              style={playing ? { transitionDelay: `${200 + i * STAGGER_MS}ms` } : undefined}
            >
              {answer}
            </span>
          )
        })}
      </div>
    </div>
  )
}

/**
 * The model's answer after every loop, on one puzzle it trained on and on the
 * new puzzle from the figure above. Right from the first loop on the one it
 * had seen; wrong at every loop on the new one, so it recalls rather than
 * works anything out.
 *
 * Server-rendered filled in. Mounted off screen, the cells hide and then fill
 * loop by loop once the visitor stops with the grid in view.
 */
export default function LoopGrid() {
  const ref = useRef<HTMLElement>(null)
  const reduced = useHydrationSafeReducedMotion()
  const settled = useSettledInView(ref, 0.35)
  const [shown, setShown] = useState(true)
  const [playing, setPlaying] = useState(false)
  const played = useRef(false)
  const timer = useRef(0)

  useEffect(() => {
    if (played.current || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return
    const box = ref.current?.getBoundingClientRect()
    if (box && box.top > window.innerHeight) setShown(false)
  }, [])

  const play = () => {
    window.clearTimeout(timer.current)
    setPlaying(false)
    setShown(false)
    // Two frames: hide with no delay, then fill with the stagger.
    requestAnimationFrame(() =>
      requestAnimationFrame(() => {
        setPlaying(true)
        setShown(true)
        timer.current = window.setTimeout(() => setPlaying(false), 200 + LOOPS * STAGGER_MS + 250)
      }),
    )
  }

  useEffect(() => {
    if (!settled || played.current || shown) return
    played.current = true
    play()
  }, [settled, shown])

  useEffect(() => () => window.clearTimeout(timer.current), [])

  const rows = (list: readonly LoopRow[]) =>
    list.map((row) => <Row key={row.name} row={row} shown={shown} playing={playing} />)

  return (
    <figure ref={ref} className="rounded border border-border bg-card/40 p-4 sm:p-5">
      <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
        <p className="font-mono text-xs uppercase tracking-[0.22em] text-accent">Loop by loop</p>
        <p className="font-mono text-xs tracking-[0.1em] text-muted-foreground">Final checkpoint</p>
      </div>
      <p className="mt-4 font-display text-lg leading-snug tracking-tight text-foreground sm:text-xl">
        Right from loop 1 on a puzzle it had seen. Wrong at every loop on a new one.
      </p>

      <div
        role="img"
        aria-label="On the training puzzle both models answer correctly at every loop. On the new puzzle the S3 model answers 0 and then 1 (correct is 5) and the Latin model always answers 0 (correct is 2)."
        className="mt-4 grid gap-2.5 rounded border border-border bg-background p-3.5"
      >
        <div aria-hidden className="grid grid-cols-[repeat(16,minmax(0,1fr))] gap-0.5 text-center font-mono text-[11px] text-muted-foreground sm:ml-[202px] sm:mr-[76px] sm:gap-[3px]">
          {Array.from({ length: LOOPS }, (_, i) => (
            <span
              key={i}
              className={`${i === 0 || i + 1 === SCORED_LOOP || i === LOOPS - 1 ? "" : "invisible sm:visible"} ${
                i + 1 === SCORED_LOOP ? "text-foreground" : ""
              }`}
            >
              {i + 1}
            </span>
          ))}
        </div>
        {rows(LOOP_ROWS.seen)}
        <div className="my-0.5 border-t border-dashed border-border" />
        {rows(LOOP_ROWS.fresh)}
        <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 border-t border-border pt-2.5 text-xs text-muted-foreground">
          <span className="flex items-center gap-1.5">
            <span className="inline-block h-[11px] w-[11px] rounded-[2px] bg-accent" />
            right
          </span>
          <span className="flex items-center gap-1.5">
            <span className="inline-block h-[11px] w-[11px] rounded-[2px] border border-muted-foreground" />
            wrong
          </span>
          <span className="flex items-center gap-1.5">
            <span className="inline-block h-[11px] w-[11px] rounded-[2px] border-[1.5px] border-foreground" />
            loop 8, scored
          </span>
          <button
            type="button"
            onClick={() => {
              played.current = true
              if (!reduced) play()
            }}
            className="ml-auto font-mono uppercase motion-reduce:hidden tracking-[0.12em] text-muted-foreground transition-colors hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
          >
            Replay
          </button>
        </div>
      </div>
      <figcaption className="mt-2 text-xs leading-relaxed text-muted-foreground">
        It trained on up to 8 loops; loop 8 is scored. The new puzzle is the one above, where the Latin model always
        says 0, the same as guessing.
      </figcaption>
    </figure>
  )
}
