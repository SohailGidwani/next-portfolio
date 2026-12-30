"use client"

import { useEffect, useRef, useState } from "react"
import { AnimatePresence, motion } from "framer-motion"
import { useHydrationSafeReducedMotion } from "@/app/hooks/useHydrationSafeReducedMotion"
import { useSettledInView } from "@/app/hooks/useSettledInView"
import { BEND, EDGES, LABELS, LATIN, PATH, POS, S3, SOURCE, TARGET, combine } from "../data"

const EASE_OUT = [0.25, 1, 0.5, 1] as const // --ease-out-soft

// Drawing units. Columns sit 100 apart; heights map 0..1 onto the box.
const W = 680
const H = 300
const R = 12
const X = (col: number) => 40 + col * 100
const Y = (y: number) => 22 + y * 256
// Phones see the s-to-t part of the graph at a readable size; the rest fades out right.
const CROP = { x: 16, w: 366 }

const EDGE_STROKE = "color-mix(in srgb, var(--muted) 42%, transparent)"
const NODE_STROKE = "color-mix(in srgb, var(--muted) 60%, transparent)"

const isPath = (s: number, t: number) => PATH.some(([a, , b]) => a === s && b === t)
const LIT = PATH.map(([s]) => s).concat(TARGET)

/** An edge from circle edge to circle edge; `trim` leaves room for the arrowhead. */
function edge(s: number, t: number, trim: number) {
  const [c0, y0] = POS[s]
  const [c1, y1] = POS[t]
  const x0 = X(c0)
  const x1 = X(c1)
  const Y0 = Y(y0)
  const Y1 = Y(y1)
  const bend = BEND[`${s}-${t}`]
  if (!bend) {
    const d = Math.hypot(x1 - x0, Y1 - Y0)
    const ux = (x1 - x0) / d
    const uy = (Y1 - Y0) / d
    return {
      d: `M${x0 + ux * R},${Y0 + uy * R} L${x1 - ux * (R + trim)},${Y1 - uy * (R + trim)}`,
      mx: (x0 + x1) / 2,
      my: (Y0 + Y1) / 2,
    }
  }
  const c1p = [x0 + (x1 - x0) / 3, Y(bend[0])]
  const c2p = [x0 + (2 * (x1 - x0)) / 3, Y(bend[1])]
  const n0 = Math.hypot(c1p[0] - x0, c1p[1] - Y0)
  const n1 = Math.hypot(x1 - c2p[0], Y1 - c2p[1])
  const p0 = [x0 + ((c1p[0] - x0) / n0) * R, Y0 + ((c1p[1] - Y0) / n0) * R]
  const p1 = [x1 - ((x1 - c2p[0]) / n1) * (R + trim), Y1 - ((Y1 - c2p[1]) / n1) * (R + trim)]
  return { d: `M${p0} C${c1p} ${c2p} ${p1}`, mx: (x0 + x1) / 2, my: (Y0 + Y1) / 2 }
}

// Precomputed once: the graph never changes.
const DISTRACTORS = EDGES.filter(([s, , t]) => !isPath(s, t)).map(([s, , t]) => ({ key: `${s}-${t}`, ...edge(s, t, 1) }))
const PATH_EDGES = PATH.map(([s, label, t]) => ({ key: `${s}-${t}`, label, under: edge(s, t, 1), over: edge(s, t, 1.5) }))

type Draw = { drawn: number; drawing: boolean }

function Graph({ crop, draw, motionOn }: { crop: boolean; draw: Draw; motionOn: boolean }) {
  // Not useId(): its server and browser values can differ here.
  const id = crop ? "puzzle-crop" : "puzzle"
  const arrow = `${id}-a`
  const arrowLit = `${id}-al`
  const fade = `${id}-f`
  const mask = `${id}-m`
  const view = crop ? `${CROP.x} 0 ${CROP.w} ${H}` : `0 0 ${W} ${H}`
  const lit = (i: number) => i < draw.drawn || (i === draw.drawn && draw.drawing)
  const nodeLit = (n: number) => {
    const i = LIT.indexOf(n)
    if (i < 0) return false
    return i === 0 ? draw.drawing || draw.drawn > 0 : draw.drawn >= i
  }

  return (
    <svg
      viewBox={view}
      className={crop ? "block w-full sm:hidden" : "hidden w-full sm:block"}
      role="img"
      aria-label="A graph of 24 nodes and 32 edges. The path from s, node 17, to t, node 3, runs through nodes 13 and 11 with edge labels 1, 1 and 5."
    >
      <defs>
        <marker id={arrow} viewBox="0 0 8 8" refX="6.5" refY="4" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
          <path d="M0,0.6 L7,4 L0,7.4 Z" style={{ fill: "color-mix(in srgb, var(--muted) 55%, transparent)" }} />
        </marker>
        <marker id={arrowLit} viewBox="0 0 8 8" refX="6.5" refY="4" markerWidth="3.4" markerHeight="3.4" orient="auto-start-reverse">
          <path d="M0,0.6 L7,4 L0,7.4 Z" style={{ fill: "var(--accent)" }} />
        </marker>
        {crop && (
          <>
            <linearGradient id={fade} x1="0" x2="1">
              <stop offset="0.92" stopColor="#fff" stopOpacity="1" />
              <stop offset="1" stopColor="#fff" stopOpacity="0" />
            </linearGradient>
            <mask id={mask} maskUnits="userSpaceOnUse" x={CROP.x} y="0" width={CROP.w} height={H}>
              <rect x={CROP.x} y="0" width={CROP.w} height={H} fill={`url(#${fade})`} />
            </mask>
          </>
        )}
      </defs>
      <g mask={crop ? `url(#${mask})` : undefined}>
        {DISTRACTORS.map((e) => (
          <path key={e.key} d={e.d} fill="none" strokeWidth={1.1} style={{ stroke: EDGE_STROKE }} markerEnd={`url(#${arrow})`} />
        ))}
        {PATH_EDGES.map((e) => (
          <path key={`${e.key}-u`} d={e.under.d} fill="none" strokeWidth={1.1} style={{ stroke: EDGE_STROKE }} markerEnd={`url(#${arrow})`} />
        ))}
        {/* pathLength normalises the dash, so one offset draws every edge in full. */}
        {PATH_EDGES.map((e, i) => (
          <path
            key={`${e.key}-o`}
            d={e.over.d}
            pathLength={1}
            fill="none"
            strokeWidth={2.4}
            strokeLinecap="round"
            strokeDasharray="1"
            markerEnd={i < draw.drawn ? `url(#${arrowLit})` : undefined}
            style={{
              stroke: "var(--accent)",
              strokeDashoffset: lit(i) ? 0 : 1,
              transition: motionOn ? "stroke-dashoffset 420ms cubic-bezier(0.25, 1, 0.5, 1)" : "none",
            }}
          />
        ))}
        {Object.entries(POS).map(([key, [col, y]]) => {
          const n = Number(key)
          const end = n === SOURCE || n === TARGET
          const on = nodeLit(n)
          return (
            <g key={key}>
              <circle
                cx={X(col)}
                cy={Y(y)}
                r={R}
                strokeWidth={end ? 1.6 : 1.1}
                style={{
                  fill: on ? "var(--accent)" : "var(--bg)",
                  stroke: on || end ? "var(--accent)" : NODE_STROKE,
                  transition: motionOn ? "fill 250ms, stroke 250ms" : "none",
                }}
              />
              <text
                x={X(col)}
                y={Y(y)}
                textAnchor="middle"
                dominantBaseline="central"
                className="font-mono"
                style={{
                  fontSize: 13,
                  fontWeight: 500,
                  fill: on ? "var(--on-accent)" : end ? "var(--fg)" : "var(--muted)",
                  transition: motionOn ? "fill 250ms" : "none",
                }}
              >
                {n}
              </text>
            </g>
          )
        })}
        {[
          [SOURCE, "s"],
          [TARGET, "t"],
        ].map(([n, name]) => (
          <text
            key={name}
            x={X(POS[n as number][0])}
            y={Y(POS[n as number][1]) - 20}
            textAnchor="middle"
            className="font-mono"
            style={{ fontSize: 13, fontWeight: 600, fill: "var(--accent)" }}
          >
            {name}
          </text>
        ))}
        {/* The labels sit on the path itself, shown once their edge is drawn. */}
        {PATH_EDGES.map((e, i) => (
          <g
            key={`${e.key}-l`}
            style={{
              opacity: i < draw.drawn ? 1 : 0,
              transform: i < draw.drawn ? "scale(1)" : "scale(0.6)",
              transformBox: "fill-box",
              transformOrigin: "center",
              transition: motionOn ? "opacity 250ms cubic-bezier(0.25, 1, 0.5, 1), transform 300ms cubic-bezier(0.25, 1, 0.5, 1)" : "none",
            }}
          >
            <rect x={e.under.mx - 10} y={e.under.my - 10} width={20} height={20} rx={3} strokeWidth={1.4} style={{ fill: "var(--bg)", stroke: "var(--accent)" }} />
            <text
              x={e.under.mx}
              y={e.under.my}
              textAnchor="middle"
              dominantBaseline="central"
              className="font-mono"
              style={{ fontSize: 13, fontWeight: 600, fill: "var(--accent)" }}
            >
              {e.label}
            </text>
          </g>
        ))}
      </g>
    </svg>
  )
}

// The worked sums, frame by frame. A frame is a list of pieces; `hot` marks
// the pair being combined right now, `answer` the result chip.
type Piece = { t: string; hot?: boolean; answer?: boolean }
type Frame = Piece[]
const [A, B, C] = LABELS
const OP = " ⊙ "

const leftToRight = (table: typeof S3 | typeof LATIN): Frame[] => {
  const first = combine(table, A, B)
  const answer = combine(table, first, C)
  return [
    [{ t: `${A}${OP}${B}${OP}${C}` }],
    [{ t: `(${A}${OP}${B})`, hot: true }, { t: `${OP}${C}` }],
    [{ t: `${first}${OP}${C}` }],
    [{ t: `(${first}${OP}${C})`, hot: true }],
    [{ t: `${A}${OP}${B}${OP}${C} = ` }, { t: String(answer), answer: true }],
  ]
}
const lastTwoFirst = (table: typeof S3 | typeof LATIN): Frame[] => {
  const inner = combine(table, B, C)
  const answer = combine(table, A, inner)
  return [
    [{ t: `${A}${OP}` }, { t: `(${B}${OP}${C})`, hot: true }],
    [{ t: `${A}${OP}${inner}` }],
    [{ t: `(${A}${OP}${inner})`, hot: true }],
    [{ t: `${A}${OP}(${B}${OP}${C}) = ` }, { t: String(answer), answer: true }],
  ]
}
const FRAMES = {
  s3: [[[{ t: `${A}${OP}${B}${OP}${C}` }]], leftToRight(S3), lastTwoFirst(S3)],
  latin: [[[{ t: `${A}${OP}${B}${OP}${C}` }]], leftToRight(LATIN), lastTwoFirst(LATIN)],
}

const STEPS = [
  { label: "Path", live: "The path from s to t has three edges, labelled 1, 1 and 5. The other 29 edges are distractors." },
  { label: "Combine", live: "Combining left to right, S3 gives 5 and Latin gives 2. Same labels, different rule." },
  { label: "Regroup", live: "Group the last two labels first. S3 still gives 5. Latin gives 5 instead of 2, so its order matters." },
]

const DRAW_MS = 420
const FRAME_MS = 560

function Sum({ rule, frame, step, accent, motionOn }: { rule: string; frame: Frame; step: number; accent: boolean; motionOn: boolean }) {
  return (
    <div className="relative h-[30px] min-w-0 whitespace-nowrap font-mono text-base">
      <AnimatePresence initial={false} mode="popLayout">
        <motion.span
          key={`${rule}-${step}-${frame.map((p) => p.t).join("")}`}
          className="absolute inset-y-0 left-0 flex items-center"
          initial={{ opacity: 0, x: 8 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: -6 }}
          transition={motionOn ? { duration: 0.3, ease: EASE_OUT } : { duration: 0 }}
        >
          {frame.map((p, i) =>
            p.answer ? (
              <span
                key={i}
                className={`inline-grid h-[26px] min-w-[26px] place-items-center rounded-[3px] px-1 font-semibold ${
                  accent ? "bg-accent text-on-accent" : "bg-foreground text-background"
                }`}
              >
                {p.t}
              </span>
            ) : (
              <span key={i} className={`whitespace-pre ${p.hot ? "text-accent" : step === 0 ? "text-muted-foreground" : "text-foreground"}`}>
                {p.t}
              </span>
            ),
          )}
        </motion.span>
      </AnimatePresence>
    </div>
  )
}

/**
 * One real puzzle, then its labels combined under both rules: left to right,
 * then with the last two grouped first. S3 gives the same answer both ways;
 * the Latin square does not, which is the whole difference between them.
 *
 * The server sends the finished state (path drawn, both sums done), so the
 * numbers are in the HTML. Once mounted below the fold it resets, and plays
 * through the three steps once the visitor stops with it in view.
 */
export default function PuzzleFigure() {
  const ref = useRef<HTMLElement>(null)
  const reduced = useHydrationSafeReducedMotion()
  const settled = useSettledInView(ref, 0.35)
  const motionOn = !reduced

  const [step, setStep] = useState(2)
  const [frame, setFrame] = useState(FRAMES.s3[2].length - 1)
  const [draw, setDraw] = useState<Draw>({ drawn: 3, drawing: false })
  const [verdict, setVerdict] = useState(true)
  const [armed, setArmed] = useState(false)
  const timers = useRef<number[]>([])
  const played = useRef(false)

  const clear = () => {
    timers.current.forEach((t) => window.clearTimeout(t))
    timers.current = []
  }
  const later = (fn: () => void, ms: number) => timers.current.push(window.setTimeout(fn, ms))

  // Off screen at mount: hold the starting frame so the first view can play.
  useEffect(() => {
    if (played.current || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return
    const box = ref.current?.getBoundingClientRect()
    if (box && box.top > window.innerHeight) {
      setArmed(true)
      setStep(0)
      setFrame(0)
      setDraw({ drawn: 0, drawing: false })
      setVerdict(false)
    }
  }, [])

  const go = (n: number, animate: boolean) => {
    clear()
    setStep(n)
    if (n === 0) {
      setFrame(0)
      setVerdict(false)
      if (!animate) {
        setDraw({ drawn: 3, drawing: false })
        return
      }
      setDraw({ drawn: 0, drawing: false })
      later(() => setDraw({ drawn: 0, drawing: true }), 60)
      for (let i = 1; i <= 3; i++) later(() => setDraw({ drawn: i, drawing: i < 3 }), 60 + i * DRAW_MS)
      return
    }
    setDraw({ drawn: 3, drawing: false })
    const frames = FRAMES.s3[n]
    if (!animate) {
      setFrame(frames.length - 1)
      setVerdict(n === 2)
      return
    }
    setFrame(0)
    setVerdict(false)
    for (let i = 1; i < frames.length; i++) later(() => setFrame(i), i * FRAME_MS)
    if (n === 2) later(() => setVerdict(true), frames.length * FRAME_MS - 200)
  }

  const play = () => {
    go(0, true)
    later(() => {
      go(1, true)
      later(() => go(2, true), FRAMES.s3[1].length * FRAME_MS + 500)
    }, 3 * DRAW_MS + 1300)
  }

  useEffect(() => {
    if (!settled || !armed || played.current) return
    played.current = true
    setArmed(false)
    play()
  }, [settled, armed])

  useEffect(() => clear, [])

  const frames = { s3: FRAMES.s3[step], latin: FRAMES.latin[step] }
  const at = Math.min(frame, frames.s3.length - 1)

  return (
    <figure ref={ref} className="rounded border border-border bg-card/40 p-4 sm:p-5">
      <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
        <p className="font-mono text-xs uppercase tracking-[0.22em] text-accent">The puzzle</p>
        <p className="font-mono text-xs tracking-[0.1em] text-muted-foreground">A real held-out puzzle</p>
      </div>
      <p className="mt-4 font-display text-lg leading-snug tracking-tight text-foreground sm:text-xl">
        Same graph, same labels. Only the rule changes.
      </p>

      <div className="mt-4 overflow-hidden rounded border border-border bg-background">
        <Graph crop={false} draw={draw} motionOn={motionOn} />
        <Graph crop draw={draw} motionOn={motionOn} />
        <div className="grid gap-2.5 border-t border-border px-3.5 py-3">
          {(
            [
              ["S3", frames.s3, true, "same"],
              ["Latin", frames.latin, false, "was 2"],
            ] as const
          ).map(([rule, ruleFrames, accent, note]) => (
            <div key={rule} className="grid min-h-[30px] grid-cols-[56px_minmax(0,1fr)_auto] items-center gap-3">
              <span className={`font-mono text-xs uppercase tracking-[0.14em] ${accent ? "text-accent" : "text-foreground"}`}>{rule}</span>
              <Sum rule={rule} frame={ruleFrames[at]} step={step} accent={accent} motionOn={motionOn} />
              <span
                className={`whitespace-nowrap font-mono text-xs uppercase tracking-[0.08em] transition-opacity duration-300 motion-reduce:transition-none ${
                  accent ? "text-accent" : "text-foreground"
                } ${verdict ? "opacity-100" : "opacity-0"}`}
                aria-hidden={!verdict}
              >
                {note}
              </span>
            </div>
          ))}
        </div>
      </div>

      <div role="group" aria-label="Steps" className="mt-4 flex flex-wrap gap-2">
        {STEPS.map((s, i) => (
          <button
            key={s.label}
            type="button"
            aria-pressed={step === i}
            onClick={() => {
              played.current = true
              setArmed(false)
              go(i, motionOn)
            }}
            className={`flex h-11 items-center gap-2 rounded border px-3 font-mono text-xs uppercase tracking-[0.12em] transition-[color,background-color,border-color,transform] duration-150 [transition-timing-function:var(--ease-out-soft)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-background active:scale-[0.97] ${
              step === i ? "border-accent bg-accent/10 text-foreground" : "border-border text-muted-foreground hover:text-foreground"
            }`}
          >
            <span className="text-accent">{i + 1}</span>
            {s.label}
          </button>
        ))}
        <button
          type="button"
          onClick={() => {
            played.current = true
            setArmed(false)
            if (motionOn) play()
            else go(2, false)
          }}
          className="ml-auto flex h-11 items-center rounded px-3 font-mono text-xs uppercase tracking-[0.12em] text-muted-foreground transition-colors hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
        >
          Replay
        </button>
      </div>

      <p aria-live="polite" className="mt-4 min-h-[3lh] border-t border-border pt-4 text-sm leading-relaxed text-foreground sm:min-h-[2lh]">
        {STEPS[step].live}
      </p>
      <figcaption className="mt-2 text-xs leading-relaxed text-muted-foreground">
        The model gets the 32 edges as a shuffled list, never this drawing.
      </figcaption>
    </figure>
  )
}
